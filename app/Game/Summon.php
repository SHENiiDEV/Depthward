<?php

namespace App\Game;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class Summon
{
    public function pull(User $user, int $count): array
    {
        return DB::transaction(function () use ($user, $count) {
            $u = User::lockForUpdate()->findOrFail($user->id);
            $free = ! $u->free_summon_used && $count === 1;

            if (! $free && $u->scrolls < $count) {
                throw ValidationException::withMessages(['summon' => 'Not enough summon scrolls.']);
            }

            $pity = config('progression.summon.pity');
            $rarities = [];
            for ($i = 0; $i < $count; $i++) {
                $n = $u->pity + 1;
                $r = $free ? 'epic' : ($n >= $pity ? 'legendary' : $this->roll());
                $u->pity = $r === 'legendary' ? 0 : $n;
                $rarities[] = $r;
            }
            if ($count >= 10 && ! array_intersect($rarities, ['rare', 'epic', 'legendary'])) {
                $rarities[$count - 1] = 'rare'; // a ×10 always contains at least a rare
            }

            $results = [];
            foreach ($rarities as $r) {
                $results[] = $this->grant($u, $r);
            }

            $u->scrolls -= $free ? 0 : $count;
            $u->summons_total += $count;
            if ($free) {
                $u->free_summon_used = true;
            }
            $u->save();

            return $results;
        });
    }

    private function roll(): string
    {
        $x = random_int(1, 100);
        foreach (config('progression.summon.rates') as $rarity => $pct) {
            if (($x -= $pct) <= 0) {
                return $rarity;
            }
        }

        return 'common';
    }

    private function grant(User $u, string $rarity): array
    {
        $keys = array_keys(array_filter(config('heroes.heroes'), fn ($h) => $h[3] === $rarity));
        $key = $keys[random_int(0, count($keys) - 1)];
        [$name, $class, $faction] = config("heroes.heroes.$key");
        $hero = $u->heroes()->where('hero_key', $key)->first();
        $new = ! $hero;
        $gold = 0;

        if ($new) {
            $u->heroes()->create(['hero_key' => $key]);
        } elseif ($hero->stars < config('progression.summon.max_stars')) {
            $hero->increment('stars');
        } else {
            $gold = config('progression.summon.duplicate_gold');
            $u->gold += $gold;
        }

        return ['key' => $key, 'name' => $name, 'class' => $class, 'faction' => $faction, 'rarity' => $rarity, 'new' => $new, 'gold' => $gold];
    }
}
