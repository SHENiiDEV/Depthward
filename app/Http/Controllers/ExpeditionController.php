<?php

namespace App\Http\Controllers;

use App\Game\BattleSimulator;
use App\Game\Economy;
use App\Game\FightService;
use App\Game\FloorGenerator;
use App\Game\QuestTracker;
use App\Game\Stats;
use App\Models\Item;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ExpeditionController extends Controller
{
    private function enemyFloor(User $user): int
    {
        return max(1, intdiv($user->depth * (int) (config('modes.expedition.enemy_ratio') * 10), 10));
    }

    /**
     * @return array{name: string, text: string}
     */
    private function today(): array
    {
        return config('modes.expedition.days')[now()->dayOfWeekIso];
    }

    public function index(Request $request): Response
    {
        $user = $request->user();
        $squad = app(FightService::class)->squad($user);

        return Inertia::render('Expeditions', [
            'today' => ['day' => now()->dayOfWeekIso] + $this->today(),
            'week' => collect(config('modes.expedition.days'))->map(fn ($d, $iso) => ['day' => $iso, 'name' => $d['name'], 'text' => $d['text']])->values(),
            'attemptsLeft' => $user->dailyAttemptsLeft('expedition'), 'attemptsMax' => config('modes.expedition.attempts'),
            'depth' => $user->depth, 'enemyFloor' => $this->enemyFloor($user),
            'enemyPower' => $user->depth > 0 ? Stats::squadPower(FloorGenerator::enemies($this->enemyFloor($user), withWall: false)) : 0,
            'squadPower' => Stats::squadPower($squad), 'squadSize' => count($squad),
        ]);
    }

    public function fight(Request $request): RedirectResponse
    {
        $squad = app(FightService::class)->squad($request->user());
        if ($request->user()->depth < 1 || ! $squad) {
            throw ValidationException::withMessages(['expedition' => 'Clear a descent floor and set a squad first.']);
        }

        $log = DB::transaction(function () use ($request, $squad) {
            $user = $request->user()->newQuery()->lockForUpdate()->findOrFail($request->user()->id);
            if ($user->dailyAttemptsLeft('expedition') < 1) {
                throw ValidationException::withMessages(['expedition' => 'No expedition attempts left today.']);
            }
            $user->useDailyAttempt('expedition');

            $log = (new BattleSimulator)->simulate($squad, FloorGenerator::enemies($this->enemyFloor($user), withWall: false), random_int(1, 2147483646));
            $lines = [];
            if ($log['winner'] === 'attacker') {
                $lines = $this->grant($user);
                app(QuestTracker::class)->bump($user, 'expedition');
            }

            return $log + ['biome' => FloorGenerator::biomeIndex($this->enemyFloor($user)), 'title' => $this->today()['name'], 'lines' => $lines];
        });

        return back()->with('battle', $log);
    }

    /**
     * @return list<string>
     */
    private function grant(User $user): array
    {
        $day = $this->today();
        $lines = [];

        foreach (['gold' => 'gold', 'crystals' => 'crystals', 'scrolls' => 'scrolls', 'runes' => 'runes'] as $field => $label) {
            $amount = $field === 'gold' && isset($day['gold_fights']) ? $day['gold_fights'] * Economy::fightGold($user->depth) : ($day[$field] ?? 0);
            if ($amount > 0) {
                $amount = (int) round($amount * ($field === 'gold' ? 1 + $user->abyssBonus('gold') : 1));
                $user->increment($field, $amount);
                $lines[] = "+$amount $label";
            }
        }
        if (isset($day['exp_fights'])) {
            $exp = (int) round($day['exp_fights'] * Economy::fightExp($user->depth) * (1 + $user->abyssBonus('exp')));
            $user->heroes()->whereNotNull('slot')->increment('exp', $exp);
            $lines[] = "+$exp exp per squad hero";
        }
        if (! empty($day['item'])) {
            $item = Item::drop($user, max(1, $user->depth));
            $lines[] = "Dropped: {$item->rarity} {$item->slot} (+{$item->value} ".strtoupper($item->stat).')';
        }

        return $lines;
    }
}
