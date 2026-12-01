<?php

namespace App\Game;

class Stats
{
    public static function heroUnit(string $key, int $level, int $stars, int $slot, array $bonus = [], int $skill = 1): array
    {
        [$name, $class, $faction, $rarity] = HeroCatalog::get($key);
        $base = config("heroes.classes.$class");
        $m = config("heroes.rarity.$rarity.mult") * Economy::heroLevelMultiplier($level) * (1 + config('balance.hero.star_bonus') * $stars);

        return [
            'key' => $key, 'name' => $name, 'class' => $class, 'faction' => $faction, 'slot' => $slot,
            'hp' => (int) round($base['hp'] * $m) + ($bonus['hp'] ?? 0), 'atk' => (int) round($base['atk'] * $m) + ($bonus['atk'] ?? 0),
            'spd' => $base['spd'], 'skill' => $skill,
        ];
    }

    public static function power(array $unit): int
    {
        return (int) round($unit['hp'] * 0.1 + $unit['atk'] * 2);
    }

    public static function squadPower(array $units): int
    {
        return array_sum(array_map(self::power(...), $units));
    }

    /** Faction bonus: 3 of a faction = +10% hp; 5 = +20% hp and +10% atk. */
    public static function factionBonus(array $units): array
    {
        $counts = array_count_values(array_column($units, 'faction'));
        $max = $counts ? max($counts) : 0;

        return match (true) {
            $max >= 5 => ['hp' => 0.20, 'atk' => 0.10],
            $max >= 3 => ['hp' => 0.10, 'atk' => 0.0],
            default => ['hp' => 0.0, 'atk' => 0.0],
        };
    }
}
