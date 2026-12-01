<?php

namespace App\Http\Controllers;

use App\Game\BattleSimulator;
use App\Game\FloorGenerator;
use App\Game\Stats;
use App\Models\UserHero;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class GameController extends Controller
{
    private function squadUnits(Request $request): array
    {
        return $request->user()->heroes()->whereNotNull('slot')->orderBy('slot')->get()
            ->map->toUnit()->all();
    }

    public function camp(Request $request)
    {
        $user = $request->user();
        $units = $this->squadUnits($request);

        return Inertia::render('Camp', [
            'depth' => $user->depth, 'gold' => $user->gold, 'squadPower' => Stats::squadPower($units), 'squadSize' => count($units),
        ]);
    }

    public function heroes(Request $request)
    {
        return Inertia::render('Heroes', ['heroes' => $request->user()->heroes()->get()->toArray()]);
    }

    public function squad(Request $request)
    {
        return Inertia::render('Squad', [
            'heroes' => $request->user()->heroes()->get()->toArray(),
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

        return Inertia::render('Descent', ['depth' => $depth, 'next' => $next, 'floors' => $floors,
            'squadPower' => Stats::squadPower($this->squadUnits($request)), 'squadSize' => count($this->squadUnits($request))]);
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

        $log = (new BattleSimulator)->simulate($squad, FloorGenerator::enemies($floor), random_int(1, 2147483646));
        $reward = 0;

        if ($log['winner'] === 'attacker') {
            $reward = $floor * 10;
            $user->increment('gold', $reward);
            if ($floor === $user->depth + 1) {
                $user->forceFill(['depth' => $floor])->save();
            }
        }

        return back()->with('battle', $log + ['floor' => $floor, 'reward' => $reward, 'boss' => FloorGenerator::isBoss($floor)]);
    }
}
