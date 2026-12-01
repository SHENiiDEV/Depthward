<?php

namespace App\Http\Controllers;

use App\Game\Summon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SummonController extends Controller
{
    public function show(Request $request)
    {
        $u = $request->user();

        return Inertia::render('Summon', [
            'rates' => config('progression.summon.rates'),
            'pity' => $u->pity, 'pityMax' => config('progression.summon.pity'),
            'freeAvailable' => ! $u->free_summon_used,
            'scrollPrice' => config('progression.summon.crystals_per_scroll'),
        ]);
    }

    public function pull(Request $request, Summon $summon)
    {
        $count = (int) $request->validate(['count' => ['required', 'in:1,10']])['count'];

        return back()->with('summon', $summon->pull($request->user(), $count));
    }

    public function buyScrolls(Request $request)
    {
        $count = (int) $request->validate(['count' => ['required', 'integer', 'min:1', 'max:100']])['count'];
        $cost = $count * config('progression.summon.crystals_per_scroll');
        $user = $request->user();

        if ($user->crystals < $cost) {
            throw ValidationException::withMessages(['summon' => 'Not enough crystals.']);
        }
        $user->decrement('crystals', $cost);
        $user->increment('scrolls', $count);

        return back()->with('status', "Bought $count scroll(s).");
    }
}
