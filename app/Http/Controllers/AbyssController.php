<?php

namespace App\Http\Controllers;

use App\Game\SeasonService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AbyssController extends Controller
{
    private static function cost(int $level): int
    {
        return 2 * ($level + 1);
    }

    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Abyss', [
            'shards' => $user->abyss_shards, 'rebirths' => $user->rebirths, 'maxDepth' => $user->max_depth, 'depth' => $user->depth,
            'minDepth' => config('abyss.min_depth'), 'canRebirth' => $user->canRebirth(), 'projectedShards' => $user->rebirthShards(),
            'upgrades' => collect(config('abyss.upgrades'))->map(fn (array $u, string $key) => [
                'key' => $key, 'name' => $u['name'], 'text' => $u['text'], 'max' => $u['max'],
                'level' => $user->abyssLevel($key), 'cost' => self::cost($user->abyssLevel($key)),
            ])->values(),
        ]);
    }

    /** Resets the descent depth; heroes and the collection stay. Grants Abyss Shards. */
    public function rebirth(Request $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $user = $request->user()->newQuery()->lockForUpdate()->findOrFail($request->user()->id);
            if (! $user->canRebirth()) {
                throw ValidationException::withMessages(['rebirth' => 'Reach floor '.config('abyss.min_depth').' to be reborn.']);
            }
            app(SeasonService::class)->trackDepth($user);
            $shards = $user->rebirthShards();
            $user->forceFill([
                'depth' => 0, 'defeats_streak' => 0, 'income_at' => now(),
                'rebirths' => $user->rebirths + 1, 'abyss_shards' => $user->abyss_shards + $shards,
            ])->save();
        });

        return redirect()->route('abyss')->with('status', 'You were reborn. The descent begins again — stronger.');
    }

    public function upgrade(Request $request): RedirectResponse
    {
        $key = $request->validate(['upgrade' => ['required', 'string']])['upgrade'];
        abort_unless(config("abyss.upgrades.$key"), 404);

        DB::transaction(function () use ($request, $key) {
            $user = $request->user()->newQuery()->lockForUpdate()->findOrFail($request->user()->id);
            $level = $user->abyssLevel($key);
            if ($level >= config("abyss.upgrades.$key.max")) {
                throw ValidationException::withMessages(['abyss' => 'This upgrade is at its maximum.']);
            }
            if ($user->abyss_shards < self::cost($level)) {
                throw ValidationException::withMessages(['abyss' => 'Not enough Abyss Shards.']);
            }
            $user->forceFill([
                'abyss_shards' => $user->abyss_shards - self::cost($level),
                'abyss_upgrades' => [...($user->abyss_upgrades ?? []), $key => $level + 1],
            ])->save();
        });

        return back()->with('status', 'Upgrade purchased.');
    }
}
