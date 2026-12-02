<?php

namespace App\Http\Controllers;

use App\Game\Economy;
use App\Game\FightService;
use App\Game\FloorGenerator;
use App\Game\QuestTracker;
use App\Game\Stats;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class GameController extends Controller
{
    private function squadUnits(Request $request): array
    {
        return $request->user()->heroes()->with('items')->whereNotNull('slot')->orderBy('slot')->get()
            ->map->toUnit()->all();
    }

    public function camp(Request $request)
    {
        $user = $request->user();
        $units = $this->squadUnits($request);

        return Inertia::render('Camp', [
            'depth' => $user->depth, 'offline' => $user->pendingIncome(), 'quests' => app(QuestTracker::class)->today($user), 'squadPower' => Stats::squadPower($units), 'squadSize' => count($units),
        ]);
    }

    public function heroes(Request $request)
    {
        return Inertia::render('Heroes', [
            'heroes' => $request->user()->heroes()->with('items')->get()->toArray(),
            'inventory' => $request->user()->items()->whereNull('user_hero_id')->get()->map->only('id', 'slot', 'rarity', 'stat', 'value')->values(),
        ]);
    }

    public function squad(Request $request)
    {
        return Inertia::render('Squad', [
            'heroes' => $request->user()->heroes()->with('items')->get()->toArray(),
            'bonuses' => config('heroes.factions'),
        ]);
    }

    public function saveSquad(Request $request)
    {
        $data = $request->validate([
            'slots' => ['required', 'array', 'size:6'],
            'slots.*' => ['nullable', 'integer'],
        ]);

        $ids = array_values(array_filter($data['slots'], fn ($v) => $v !== null));
        $owned = $request->user()->heroes()->whereIn('id', $ids)->pluck('id')->all();

        if (count($ids) < 1 || count($ids) > 5 || count($ids) !== count(array_unique($ids)) || count($owned) !== count($ids)) {
            throw ValidationException::withMessages(['slots' => 'Squad must have 1–5 different heroes from your collection.']);
        }

        $request->user()->heroes()->update(['slot' => null]);
        foreach ($data['slots'] as $slot => $id) {
            if ($id !== null) {
                $request->user()->heroes()->whereKey($id)->update(['slot' => (int) $slot]);
            }
        }

        return back()->with('status', 'Squad saved.');
    }

    public function descent(Request $request)
    {
        $depth = $request->user()->depth;
        $next = $depth + 1;
        $floors = collect(range(max(1, $next - 3), $next + 6))->map(fn ($n) => FloorGenerator::info($n) + ['cleared' => $n <= $depth]);

        $cfg = config('shop.offer');
        $user = $request->user();
        $offer = $user->defeats_streak >= $cfg['defeats_streak']
            && (! $user->offer_dismissed_at || $user->offer_dismissed_at->lt(now()->subHours($cfg['cooldown_hours'])))
            ? ['product' => 'breakthrough_s', 'name' => config('shop.products.breakthrough_s.name'), 'price' => config('shop.products.breakthrough_s.price'),
                'grants' => config('shop.products.breakthrough_s.grants'), 'currency' => config('payment.currency')]
            : null;

        return Inertia::render('Descent', ['offer' => $offer, 'depth' => $depth, 'biome' => FloorGenerator::biomeIndex($next), 'layerNow' => FloorGenerator::info($next),
            'rebirth' => ['available' => $user->canRebirth(), 'shards' => $user->rebirthShards(), 'minDepth' => config('abyss.min_depth')], 'next' => $next, 'floors' => $floors,
            'squadPower' => Stats::squadPower($this->squadUnits($request)), 'squadSize' => count($this->squadUnits($request)), 'costs' => collect($floors)->mapWithKeys(fn ($f) => [$f['floor'] => self::energyCost($f['floor'])])]);
    }

    public static function energyCost(int $floor): int
    {
        return Economy::energyCost($floor);
    }

    public function fight(Request $request)
    {
        $user = $request->user();
        $floor = (int) $request->validate(['floor' => ['required', 'integer', 'min:1']])['floor'];

        // Only already cleared floors or the next one: no skipping ahead.
        if ($floor > $user->depth + 1) {
            throw ValidationException::withMessages(['floor' => 'Clear the previous floor first.']);
        }
        $squad = $this->squadUnits($request);
        if (! $squad) {
            throw ValidationException::withMessages(['floor' => 'Place at least one hero in your squad.']);
        }
        $log = app(FightService::class)->run($user, $floor, $squad);
        if ($log === null) {
            throw ValidationException::withMessages(['floor' => 'Not enough energy.']);
        }

        return back()->with('battle', $log);
    }

    /** Premium: repeats fights on the deepest cleared floor while energy lasts (bounded per request). */
    public function autofarm(Request $request)
    {
        $user = $request->user();
        if (! $user->isPremium()) {
            throw ValidationException::withMessages(['floor' => 'Auto-farm is a Premium feature.']);
        }
        $squad = $this->squadUnits($request);
        if ($user->depth < 1 || ! $squad) {
            throw ValidationException::withMessages(['floor' => 'Clear a floor and set a squad first.']);
        }

        $sum = ['floor' => $user->depth, 'fights' => 0, 'wins' => 0, 'gold' => 0, 'exp' => 0, 'drops' => 0];
        for ($i = 0; $i < config('shop.premium.autofarm_max_fights'); $i++) {
            $log = app(FightService::class)->run($user, $user->depth, $squad);
            if ($log === null) {
                break;
            }
            $sum['fights']++;
            if ($log['winner'] !== 'attacker') {
                break;
            }
            $sum['wins']++;
            $sum['gold'] += $log['reward'];
            $sum['exp'] += $log['exp'];
            $sum['drops'] += count($log['drops']);
        }
        if ($sum['fights'] === 0) {
            throw ValidationException::withMessages(['floor' => 'Not enough energy.']);
        }

        return back()->with('autofarm', $sum);
    }
}
