<?php

namespace App\Payments;

use App\Game\Economy;
use App\Game\SeasonService;
use App\Game\Summon;
use App\Mail\PaymentReceiptMail;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class OrderFulfiller
{
    /** Applies a gateway notification. Idempotent: an order is credited at most once. */
    public function process(CallbackResult $result): ?Order
    {
        $paid = null;

        DB::transaction(function () use ($result, &$paid) {
            $order = Order::lockForUpdate()->find($result->orderId);

            if (! $order || $order->gateway_id !== $result->gatewayId || $order->status !== 'pending') {
                return; // unknown, mismatched or already processed
            }

            if ($result->status !== 'paid') {
                $order->update(['status' => 'failed']);

                return;
            }

            $user = User::lockForUpdate()->findOrFail($order->user_id);
            $this->grant($user, config("shop.products.{$order->product}"));
            $order->forceFill([
                'status' => 'paid', 'paid_at' => now(),
                'invoice_number' => Order::nextInvoiceNumber(now()->year),
                // The invoice shows the buyer as they were at the time of sale, even if the profile changes later.
                'billing' => [
                    'name' => trim("{$user->name} {$user->surname}"), 'email' => $user->email,
                    'street' => $user->street, 'city' => $user->city, 'post_code' => $user->post_code,
                    'country' => config("countries.all.{$user->country}", $user->country),
                ],
            ])->save();
            $paid = $order;
        });

        if ($paid) {
            Mail::to($paid->user)->send(new PaymentReceiptMail($paid));
        }

        return $paid;
    }

    private function grant(User $user, array $product): void
    {
        $g = $product['grants'];
        foreach (['crystals', 'scrolls', 'runes', 'gold'] as $field) {
            if (isset($g[$field])) {
                $user->$field += $g[$field];
            }
        }
        if (isset($g['gold_fights'])) { // sized to the wall the player is facing
            $user->gold += $g['gold_fights'] * Economy::fightGold(max(1, $user->depth));
        }
        if (isset($g['premium_days'])) {
            $from = $user->premium_until?->isFuture() ? $user->premium_until : now();
            $user->premium_until = $from->copy()->addDays($g['premium_days']);
        }

        if (! empty($g['season_pass'])) {
            app(SeasonService::class)->activatePass($user);
        }
        for ($i = 0; $i < ($g['epic_hero'] ?? 0); $i++) {
            app(Summon::class)->grant($user, 'epic');
        }
        $user->save();
    }
}
