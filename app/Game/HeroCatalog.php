<?php

namespace App\Game;

class HeroCatalog
{
    /**
     * Hero definition by key. Regular heroes live in config; season heroes are keys like "season_3".
     *
     * @return array{0: string, 1: string, 2: string, 3: string} name, class, faction, rarity
     */
    public static function get(string $key): array
    {
        if (preg_match('/^season_(\d+)$/', $key, $m)) {
            $list = config('seasons.heroes');
            $n = (int) $m[1] - 1;
            [$name, $class, $faction] = $list[$n % count($list)];
            $cycle = intdiv($n, count($list));

            return [$name.($cycle > 0 ? ' '.($cycle + 1) : ''), $class, $faction, 'legendary'];
        }

        return config("heroes.heroes.$key") ?? throw new \InvalidArgumentException("Unknown hero: $key");
    }

    public static function seasonKey(int $season): string
    {
        return "season_$season";
    }
}
