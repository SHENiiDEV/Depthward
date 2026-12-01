<?php

namespace App\Game;

class FloorGenerator
{
    public const BASE_POWER = 1.0; // P0 multiplier on class base stats

    /** Keeps stats inside integer range on absurdly deep floors (1.07^n overflows near n = 570). */
    public const MAX_STAT = 1_000_000_000_000_000;

    /** Strength growth: P(n) = P0 * 1.07^n * (1 + 0.5 * floor(n/50)). */
    public static function scale(int $n): float
    {
        return self::BASE_POWER * 1.07 ** $n * (1 + 0.5 * intdiv($n, 50));
    }

    public static function isBoss(int $n): bool
    {
        return $n % 10 === 0;
    }

    public static function biomeIndex(int $n): int
    {
        return intdiv($n - 1, 50) % count(config('heroes.biomes'));
    }

    /** Deterministic enemy squad for floor $n (same floor => same lineup). */
    public static function enemies(int $n): array
    {
        $biome = config('heroes.biomes')[self::biomeIndex($n)];
        $seed = crc32("floor:$n");
        $elite = Layer::isElite($n);
        $k = self::scale($n) * ($n <= 5 ? 0.4 : 0.8) * ($elite ? 1.25 : 1.0); // gentle opening floors
        $classes = ['guardian', 'blade', $seed & 1 ? 'guardian' : 'blade', 'marksman', $seed & 2 ? 'mage' : 'warden'];

        $units = [];
        foreach ($classes as $slot => $class) {
            $base = config("heroes.classes.$class");
            [$name, $faction] = $biome[$class];
            $name = ($elite ? 'Elite ' : '').$name;
            $units[] = [
                'name' => $name, 'class' => $class, 'faction' => $faction, 'slot' => $slot,
                'hp' => (int) min(self::MAX_STAT, round($base['hp'] * $k)), 'atk' => (int) min(self::MAX_STAT, round($base['atk'] * $k)), 'spd' => $base['spd'],
            ];
        }

        if (self::isBoss($n)) {
            $units[1] = [...$units[1], 'name' => 'Boss: '.$biome['guardian'][0], 'class' => 'guardian',
                'hp' => (int) min(self::MAX_STAT, $units[1]['hp'] * 3), 'atk' => (int) min(self::MAX_STAT, round($units[1]['atk'] * 1.5)), 'spd' => 80];
        }

        return $units;
    }

    public static function info(int $n): array
    {
        return ['floor' => $n, 'boss' => self::isBoss($n), 'biome' => config('heroes.biomes')[self::biomeIndex($n)]['name'],
            'layer' => Layer::index($n) + 1, 'modifiers' => Layer::modifiers($n),
            'power' => Stats::squadPower(self::enemies($n))];
    }
}
