<?php

namespace App\Game;

use App\Models\SeasonProgress;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SeasonService
{
    /**
     * @return array{number: int, name: string, starts: Carbon, ends: Carbon, daysLeft: int, hero: array<string, string>}
     */
    public function current(): array
    {
        $length = config('seasons.weeks') * 7;
        $epoch = Carbon::parse(config('seasons.epoch'))->startOfDay();
        $index = max(0, intdiv((int) $epoch->diffInDays(today(), false), $length));
        $starts = $epoch->copy()->addDays($index * $length);
        $names = config('seasons.names');
        $number = $index + 1;
        [$name, $class, $faction] = HeroCatalog::get(HeroCatalog::seasonKey($number));

        return [
            'number' => $number, 'name' => $names[$index % count($names)].($index >= count($names) ? ' '.(intdiv($index, count($names)) + 1) : ''),
            'starts' => $starts, 'ends' => $starts->copy()->addDays($length),
            'daysLeft' => max(0, (int) now()->startOfDay()->diffInDays($starts->copy()->addDays($length))),
            'hero' => ['key' => HeroCatalog::seasonKey($number), 'name' => $name, 'class' => $class, 'faction' => $faction],
        ];
    }

    public function progress(User $user): SeasonProgress
    {
        $season = $this->current()['number'];

        return SeasonProgress::firstOrCreate(['user_id' => $user->id, 'season' => $season], ['points' => 0, 'premium' => false, 'best_depth' => 0, 'claimed' => []]);
    }

    public static function level(int $points): int
    {
        return min(config('seasons.pass.levels'), intdiv($points, config('seasons.pass.points_per_level')));
    }

    public function addPoints(User $user, int $points): void
    {
        if ($points > 0) {
            $this->progress($user)->increment('points', $points);
        }
    }

    /** Remembers the deepest floor reached this season (kept across rebirths). */
    public function trackDepth(User $user): void
    {
        $progress = $this->progress($user);
        if ($user->depth > $progress->best_depth) {
            $progress->update(['best_depth' => $user->depth]);
        }
    }

    public function activatePass(User $user): void
    {
        $this->progress($user)->update(['premium' => true]);
    }

    /**
     * Rewards of one pass level.
     *
     * @return array{free: array<string, mixed>, premium: array<string, mixed>}
     */
    public static function rewards(int $level): array
    {
        $pass = config('seasons.pass');
        $free = ['gold' => $level * 150];
        $premium = ['scrolls' => 1];

        if ($level % 5 === 0) {
            $free['crystals'] = 20;
        }
        if ($level % 10 === 0) {
            $premium['crystals'] = 100;
        }
        if ($level === $pass['levels']) {
            $free['crystals'] = ($free['crystals'] ?? 0) + 100;
            $premium['crystals'] = ($premium['crystals'] ?? 0) + 200;
        }
        if ($level === $pass['hero_level_free']) {
            $free['hero'] = true;
        }
        if ($level === $pass['hero_level_premium']) {
            $premium['hero'] = true;
        }

        return ['free' => $free, 'premium' => $premium];
    }

    public function claim(User $user, string $track, int $level): void
    {
        DB::transaction(function () use ($user, $track, $level) {
            abort_unless(in_array($track, ['free', 'premium'], true) && $level >= 1 && $level <= config('seasons.pass.levels'), 404);
            $progress = SeasonProgress::whereKey($this->progress($user)->id)->lockForUpdate()->firstOrFail();

            if (self::level($progress->points) < $level) {
                throw ValidationException::withMessages(['season' => 'This level is not reached yet.']);
            }
            if ($track === 'premium' && ! $progress->premium) {
                throw ValidationException::withMessages(['season' => 'The premium track needs the Season Pass.']);
            }
            if ($progress->hasClaimed($track, $level)) {
                throw ValidationException::withMessages(['season' => 'Already collected.']);
            }

            $reward = self::rewards($level)[$track];
            $locked = User::lockForUpdate()->findOrFail($user->id);
            foreach (['gold', 'crystals', 'scrolls'] as $field) {
                if (isset($reward[$field])) {
                    $locked->$field += $reward[$field];
                }
            }
            if (! empty($reward['hero'])) {
                $this->grantSeasonHero($locked);
            }
            $locked->save();
            $progress->update(['claimed' => [...($progress->claimed ?? []), "$track:$level"]]);
        });
    }

    /** New hero, or an extra star when the hero is already owned. */
    private function grantSeasonHero(User $user): void
    {
        $key = HeroCatalog::seasonKey($this->current()['number']);
        $hero = $user->heroes()->where('hero_key', $key)->first();

        if (! $hero) {
            $user->heroes()->create(['hero_key' => $key]);
        } elseif ($hero->stars < config('progression.summon.max_stars')) {
            $hero->increment('stars');
        } else {
            $user->gold += config('progression.summon.duplicate_gold');
        }
    }

    /**
     * Top of the seasonal depth ranking. Entries use pseudonyms, not account names.
     *
     * @return list<array{rank: int, name: string, depth: int, you: bool}>
     */
    public function leaderboard(User $user, int $limit = 20): array
    {
        return SeasonProgress::where('season', $this->current()['number'])->where('best_depth', '>', 0)
            ->orderByDesc('best_depth')->orderBy('id')->limit($limit)->get()
            ->map(fn (SeasonProgress $p, int $i) => ['rank' => $i + 1, 'name' => self::pseudonym($p->user_id), 'depth' => $p->best_depth, 'you' => $p->user_id === $user->id])
            ->all();
    }

    public function rankOf(User $user): ?int
    {
        $mine = $this->progress($user);
        if ($mine->best_depth < 1) {
            return null;
        }

        return 1 + SeasonProgress::where('season', $mine->season)
            ->where(fn ($q) => $q->where('best_depth', '>', $mine->best_depth)->orWhere(fn ($q) => $q->where('best_depth', $mine->best_depth)->where('id', '<', $mine->id)))
            ->count();
    }

    public static function pseudonym(int $userId): string
    {
        $words = ['Delver', 'Warden', 'Seeker', 'Pilgrim', 'Reaver', 'Lantern', 'Hollow', 'Ember'];

        return $words[$userId % count($words)].'-'.strtoupper(base_convert((string) (($userId * 7919) % 46656 + 1000), 10, 36));
    }
}
