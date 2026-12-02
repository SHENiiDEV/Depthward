<?php

namespace App\Http\Controllers;

use App\Game\SeasonService;
use App\Payments\CustomOrder;
use App\Payments\PaymentAccess;
use App\Payments\PaymentGateway;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ShopController extends Controller
{
    public static function describe(array $grants): array
    {
        $out = [];
        if (! empty($grants['epic_hero'])) {
            $out[] = 'An epic hero';
        }
        if (! empty($grants['season_pass'])) {
            $out[] = '50 reward levels, the season hero at level 30 (free track: level 50), scrolls and crystals';
        }
        if (! empty($grants['premium_days'])) {
            $out[] = "{$grants['premium_days']} days of Premium: auto-farm, battle skip, +50% energy, daily crystals";
        }
        if (! empty($grants['gold_fights'])) {
            $out[] = "Gold worth {$grants['gold_fights']} won fights at your current depth";
        }
        foreach (['crystals' => 'crystals', 'scrolls' => 'summon scrolls', 'runes' => 'runes', 'gold' => 'gold'] as $k => $label) {
            if (! empty($grants[$k])) {
                $out[] = number_format($grants[$k]).' '.$label;
            }
        }

        return $out;
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $starterOwned = $user->orders()->where('product', 'starter')->where('status', 'paid')->exists();

        $passActive = app(SeasonService::class)->progress($user)->premium;

        $products = collect(config('shop.products'))->map(fn ($p, $key) => [
            'key' => $key, 'name' => $p['name'], 'group' => $p['group'], 'price' => $p['price'],
            'contents' => self::describe($p['grants']), 'crystals' => $p['grants']['crystals'] ?? 0, 'once' => $p['once'] ?? false,
            'disabled' => match (true) {
                ($p['once'] ?? false) && $starterOwned => 'Already purchased',
                ! empty($p['grants']['season_pass']) && $passActive => 'Active this season',
                default => null,
            },
        ])->values();

        return Inertia::render('Shop', [
            'products' => $products, 'currency' => config('payment.currency'),
            'comingSoon' => config('shop.coming_soon'),
            'premiumUntil' => $user->premium_until?->toIso8601String(),
            'dailyAvailable' => $user->isPremium() && (! $user->daily_claimed_at || ! $user->daily_claimed_at->isToday()),
            'dailyCrystals' => config('shop.premium.daily_crystals'),
            'premiumPerks' => [
                'energyPercent' => (int) round((config('shop.premium.energy_multiplier') - 1) * 100),
                'autofarmFights' => config('shop.premium.autofarm_max_fights'),
            ],
            'emailVerified' => $user->hasVerifiedEmail(),
            'paymentsOpen' => PaymentAccess::isOpenFor($user),
            'testMode' => config('payment.driver') === 'test',
            'custom' => [
                'items' => collect(config('shop.custom.items'))->map(fn ($item, $key) => [
                    'key' => $key, 'label' => $item['label'], 'cents' => $item['cents_per_step'], 'max' => $item['max_steps'],
                    'per' => ($item['per_fight'] ?? false) ? $item['step'] * CustomOrder::goldPerFight($user) : $item['step'],
                ])->values(),
                'minTotal' => config('shop.custom.min_total'),
            ],
        ]);
    }

    public function buy(Request $request, PaymentGateway $gateway)
    {
        $data = $request->validate(['product' => ['required', 'string'], ...CustomOrder::rules()]);
        $key = $data['product'];
        if (! PaymentAccess::isOpenFor($request->user())) {
            throw ValidationException::withMessages(['product' => 'Purchases are not open yet. Please check back soon.']);
        }
        $user = $request->user();
        if ($key === 'custom') {
            $quote = CustomOrder::quote($data['items'] ?? [], $user);
            $product = ['price' => $quote['amount'], 'grants' => $quote['grants']];
        } else {
            $product = config("shop.products.$key") ?? abort(404);
        }

        if (! $user->hasVerifiedEmail()) {
            throw ValidationException::withMessages(['product' => 'Please confirm your email before your first purchase.']);
        }
        if (! empty($product['grants']['season_pass']) && app(SeasonService::class)->progress($user)->premium) {
            throw ValidationException::withMessages(['product' => 'The Season Pass is already active for this season.']);
        }
        if (($product['once'] ?? false) && $user->orders()->where('product', $key)->where('status', 'paid')->exists()) {
            throw ValidationException::withMessages(['product' => 'This pack can be bought once per account.']);
        }

        $order = $user->orders()->create([
            'product' => $key, 'amount' => $product['price'], 'currency' => config('payment.currency'), 'grants' => $product['grants'],
            'status' => 'pending', 'gateway' => config('payment.driver'),
        ]);

        $url = $gateway->createPayment($order, [
            'name' => $user->name, 'surname' => $user->surname, 'email' => $user->email, 'phone' => $user->phone,
            'street' => $user->street, 'city' => $user->city, 'country' => $user->country, 'post_code' => $user->post_code,
        ]);

        return Inertia::location($url);
    }

    public function back(Request $request)
    {
        $order = $request->user()->orders()->find($request->query('order'));

        if ($order?->status === 'paid') {
            return redirect()->route('shop')->with('purchase', [
                'key' => $order->product, 'name' => $order->productName(), 'contents' => $order->contents(),
                'number' => $order->number,
            ]);
        }

        return redirect()->route('shop')->with('status', match ($order?->status) {
            'failed' => 'Payment was declined. You have not been charged.',
            default => 'Payment is still processing.',
        });
    }

    public function claimDaily(Request $request)
    {
        $user = $request->user();
        if (! $user->isPremium() || ($user->daily_claimed_at && $user->daily_claimed_at->isToday())) {
            throw ValidationException::withMessages(['daily' => 'Nothing to claim today.']);
        }
        $user->increment('crystals', config('shop.premium.daily_crystals'));
        $user->forceFill(['daily_claimed_at' => now()])->save();

        return back()->with('status', 'Daily crystals collected.');
    }

    public function dismissOffer(Request $request)
    {
        $request->user()->forceFill(['offer_dismissed_at' => now()])->save();

        return back();
    }
}
