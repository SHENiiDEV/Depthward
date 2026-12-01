<?php

namespace App\Http\Controllers;

use App\Game\SeasonService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SeasonController extends Controller
{
    public function index(Request $request, SeasonService $seasons): Response
    {
        $user = $request->user();
        $season = $seasons->current();
        $progress = $seasons->progress($user);
        $level = SeasonService::level($progress->points);
        $per = config('seasons.pass.points_per_level');

        return Inertia::render('Season', [
            'season' => ['number' => $season['number'], 'name' => $season['name'], 'daysLeft' => $season['daysLeft'], 'ends' => $season['ends']->toDateString(), 'hero' => $season['hero']],
            'points' => $progress->points, 'level' => $level, 'pointsPerLevel' => $per, 'premium' => $progress->premium,
            'heroLevels' => ['premium' => config('seasons.pass.hero_level_premium'), 'free' => config('seasons.pass.hero_level_free')],
            'levels' => collect(range(1, config('seasons.pass.levels')))->map(fn (int $l) => [
                'level' => $l, 'rewards' => SeasonService::rewards($l),
                'claimed' => ['free' => $progress->hasClaimed('free', $l), 'premium' => $progress->hasClaimed('premium', $l)],
            ])->values(),
            'bestDepth' => $progress->best_depth, 'rank' => $seasons->rankOf($user), 'leaderboard' => $seasons->leaderboard($user),
            'pseudonym' => SeasonService::pseudonym($user->id),
        ]);
    }

    public function claim(Request $request, SeasonService $seasons, string $track, int $level): RedirectResponse
    {
        $seasons->claim($request->user(), $track, $level);

        return back()->with('status', 'Season reward collected.');
    }
}
