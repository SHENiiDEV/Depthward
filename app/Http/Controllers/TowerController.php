<?php

namespace App\Http\Controllers;

use App\Game\BattleSimulator;
use App\Game\FightService;
use App\Game\FloorGenerator;
use App\Game\SeasonService;
use App\Game\Stats;
use App\Game\Tower;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TowerController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $next = $user->tower_floor + 1;
        $squad = app(FightService::class)->squad($user);

        return Inertia::render('Tower', [
            'cleared' => $user->tower_floor,
            'floors' => collect(range($next, $next + 3))->map(fn (int $n) => Tower::info($n))->values(),
            'squadPower' => Stats::squadPower($squad), 'squadSize' => count($squad),
        ]);
    }

    /** One fight on the next tower floor: no energy, no attempt limit; rewards only on the first clear. */
    public function fight(Request $request): RedirectResponse
    {
        $squad = app(FightService::class)->squad($request->user());
        if (! $squad) {
            throw ValidationException::withMessages(['tower' => 'Place at least one hero in your squad.']);
        }

        $log = DB::transaction(function () use ($request, $squad) {
            $user = $request->user()->newQuery()->lockForUpdate()->findOrFail($request->user()->id);
            $floor = $user->tower_floor + 1;
            $log = (new BattleSimulator)->simulate($squad, Tower::enemies($floor), random_int(1, 2147483646));
            $lines = [];

            if ($log['winner'] === 'attacker') {
                $reward = Tower::reward($floor);
                $user->increment('runes', $reward['runes']);
                $user->increment('crystals', $reward['crystals']);
                $user->forceFill(['tower_floor' => $floor])->save();
                app(SeasonService::class)->addPoints($user, config('seasons.points.tower_floor'));
                $lines = ["+{$reward['runes']} runes", ...($reward['crystals'] ? ["+{$reward['crystals']} crystals"] : [])];
            }

            return $log + ['biome' => FloorGenerator::biomeIndex(max(1, $floor * 2)), 'title' => "Tower floor $floor", 'lines' => $lines];
        });

        return back()->with('battle', $log);
    }
}
