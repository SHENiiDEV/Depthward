<?php

namespace App\Http\Controllers;

use App\Game\ArenaService;
use App\Game\FightService;
use App\Game\Stats;
use App\Models\ArenaOpponent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ArenaController extends Controller
{
    public function index(Request $request, ArenaService $arena): Response
    {
        $user = $request->user();
        $power = Stats::squadPower(app(FightService::class)->squad($user));
        $arena->ensureOpponents($user, $power);

        return Inertia::render('Arena', [
            'rating' => $user->arena_rating, 'league' => ArenaService::league($user->arena_rating),
            'tokens' => $user->arena_tokens, 'attemptsLeft' => $user->dailyAttemptsLeft('arena'),
            'attemptsMax' => config('modes.arena.attempts'), 'squadPower' => $power,
            'tokensPerScroll' => config('modes.arena.tokens_per_scroll'),
            'opponents' => ArenaOpponent::where('user_id', $user->id)->where('finished', false)->get()
                ->map(fn (ArenaOpponent $o) => $o->only('id', 'name', 'emblem', 'style', 'bracket', 'power'))->values(),
        ]);
    }

    public function fight(Request $request, ArenaService $arena): RedirectResponse
    {
        $id = (int) $request->validate(['opponent' => ['required', 'integer']])['opponent'];
        $squad = app(FightService::class)->squad($request->user());
        if (! $squad) {
            throw ValidationException::withMessages(['arena' => 'Place at least one hero in your squad.']);
        }

        $opponent = ArenaOpponent::where('user_id', $request->user()->id)->findOrFail($id);

        return back()->with('battle', $arena->fight($request->user(), $opponent, $squad));
    }

    public function exchange(Request $request): RedirectResponse
    {
        $per = config('modes.arena.tokens_per_scroll');
        $count = (int) $request->validate(['count' => ['required', 'integer', 'min:1', 'max:50']])['count'];
        $user = $request->user();

        if ($user->arena_tokens < $count * $per) {
            throw ValidationException::withMessages(['arena' => 'Not enough arena tokens.']);
        }
        $user->decrement('arena_tokens', $count * $per);
        $user->increment('scrolls', $count);

        return back()->with('status', "Exchanged for $count scroll(s).");
    }
}
