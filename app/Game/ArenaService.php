<?php

namespace App\Game;

use App\Models\ArenaOpponent;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ArenaService
{
    /**
     * @return array{name: string, next: ?int}
     */
    public static function league(int $rating): array
    {
        $cfg = config('modes.arena');
        if ($rating >= $cfg['endless_from']) { // no top league: the ladder never ends
            return ['name' => 'Legend '.(intdiv($rating - $cfg['endless_from'], $cfg['endless_step']) + 1),
                'next' => $cfg['endless_from'] + (intdiv($rating - $cfg['endless_from'], $cfg['endless_step']) + 1) * $cfg['endless_step']];
        }
        $name = 'Bronze';
        $next = null;
        foreach ($cfg['leagues'] as $league => $from) {
            if ($rating >= $from) {
                $name = $league;
            } elseif ($next === null) {
                $next = $from;
            }
        }

        return ['name' => $name, 'next' => $next ?? $cfg['endless_from']];
    }

    /** Keeps a fresh set of AI rivals on offer, scaled to the player's squad power. */
    public function ensureOpponents(User $user, int $playerPower): void
    {
        $open = ArenaOpponent::where('user_id', $user->id)->where('finished', false)->count();
        if ($playerPower < 1 || $open >= config('modes.arena.offered')) {
            return;
        }
        ArenaOpponent::where('user_id', $user->id)->where('finished', false)->update(['finished' => true]);
        for ($i = 0; $i < config('modes.arena.offered'); $i++) {
            $this->generate($user, $playerPower);
        }
    }

    private function generate(User $user, int $playerPower): ArenaOpponent
    {
        $brackets = config('modes.arena.brackets');
        $roll = random_int(1, 100);
        $bracket = $roll <= $brackets['weaker']['chance'] ? 'weaker' : ($roll <= $brackets['weaker']['chance'] + $brackets['equal']['chance'] ? 'equal' : 'stronger');
        $factor = random_int((int) ($brackets[$bracket]['min'] * 100), (int) ($brackets[$bracket]['max'] * 100)) / 100;
        $style = ['aggressor', 'defender', 'faction'][random_int(0, 2)];
        $factions = array_keys(config('heroes.factions'));
        $main = $factions[random_int(0, 3)];

        $units = $this->build($style, $main, (int) round($playerPower * $factor));
        $name = config('modes.arena.titles')[random_int(0, 6)].' '.config('modes.arena.names')[random_int(0, 14)];

        return ArenaOpponent::create([
            'user_id' => $user->id, 'name' => $name, 'emblem' => $main, 'style' => $style, 'bracket' => $bracket,
            'power' => Stats::squadPower($units), 'units' => $units,
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function build(string $style, string $mainFaction, int $targetPower): array
    {
        $lineup = $style === 'defender' ? ['guardian', 'guardian', 'blade', 'warden', 'mage'] : ['guardian', 'blade', 'blade', 'marksman', 'mage'];
        $factions = array_keys(config('heroes.factions'));
        $raw = [];
        foreach ($lineup as $slot => $class) {
            $faction = $style === 'faction' ? $mainFaction : $factions[random_int(0, 3)];
            $heroKey = collect(config('heroes.heroes'))->search(fn ($h) => $h[1] === $class && $h[2] === $faction);
            $hero = config("heroes.heroes.$heroKey");
            $base = config("heroes.classes.$class");
            $raw[] = ['key' => $heroKey, 'name' => $hero[0], 'class' => $class, 'faction' => $faction, 'slot' => $slot, 'hp' => $base['hp'], 'atk' => $base['atk'], 'spd' => $base['spd']];
        }
        $k = $targetPower / max(1, Stats::squadPower($raw));

        return array_map(fn (array $u) => [...$u, 'hp' => max(1, (int) round($u['hp'] * $k)), 'atk' => max(1, (int) round($u['atk'] * $k))], $raw);
    }

    /**
     * @param  list<array<string, mixed>>  $squad
     * @return array<string, mixed>
     */
    public function fight(User $user, ArenaOpponent $opponent, array $squad): array
    {
        return DB::transaction(function () use ($user, $opponent, $squad) {
            $u = User::lockForUpdate()->findOrFail($user->id);
            if ($opponent->user_id !== $u->id || $opponent->finished) {
                throw ValidationException::withMessages(['arena' => 'This rival is no longer available.']);
            }
            if ($u->dailyAttemptsLeft('arena') < 1) {
                throw ValidationException::withMessages(['arena' => 'No arena attempts left today.']);
            }

            $log = (new BattleSimulator)->simulate($squad, $opponent->units, random_int(1, 2147483646));
            $win = $log['winner'] === 'attacker';
            $cfg = config('modes.arena');
            $bracket = $cfg['brackets'][$opponent->bracket];

            $ratingDelta = $win ? $bracket['win'] : -min($u->arena_rating, $cfg['loss_rating']);
            $tokens = $win ? $bracket['tokens'] : $cfg['loss_tokens'];
            $u->useDailyAttempt('arena');
            $u->forceFill(['arena_rating' => $u->arena_rating + $ratingDelta, 'arena_tokens' => $u->arena_tokens + $tokens])->save();
            ArenaOpponent::where('user_id', $u->id)->where('finished', false)->update(['finished' => true]);
            app(QuestTracker::class)->bump($u, 'arena_fight');
            if ($win) {
                app(SeasonService::class)->addPoints($u, config('seasons.points.arena_win'));
            }

            return $log + ['biome' => 5, 'title' => 'Arena: '.$opponent->name, 'lines' => [
                ($ratingDelta >= 0 ? '+' : '').$ratingDelta.' rating ('.self::league($u->arena_rating)['name'].')',
                "+$tokens arena tokens",
            ]];
        });
    }
}
