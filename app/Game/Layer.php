<?php

namespace App\Game;

/** A layer is a block of 50 floors with its own biome and (from layer 1) 1-2 modifiers. */
class Layer
{
    public const FLOORS = 50;

    public static function index(int $floor): int
    {
        return intdiv($floor - 1, self::FLOORS);
    }

    /** Layers past the first circle of six biomes bring elite versions of the enemies. */
    public static function isElite(int $floor): bool
    {
        return self::index($floor) >= count(config('heroes.biomes'));
    }

    /**
     * @return list<array{key: string, name: string, text: string}>
     */
    public static function modifiers(int $floor): array
    {
        $layer = self::index($floor);
        if ($layer === 0) {
            return [];
        }

        $keys = array_keys(config('layers.modifiers'));
        $seed = crc32("layer:$layer");
        $first = $seed % count($keys);
        $picked = [$keys[$first]];
        if (($seed >> 5) & 1) { // roughly half of the layers get a second rule
            $picked[] = $keys[($first + 1 + intdiv($seed >> 8, 3) % (count($keys) - 1)) % count($keys)];
        }

        return array_map(fn (string $k) => ['key' => $k] + array_intersect_key(config("layers.modifiers.$k"), array_flip(['name', 'text'])), $picked);
    }

    /**
     * Combined effects of the floor's modifiers.
     *
     * @return array<string, mixed>
     */
    public static function effects(int $floor): array
    {
        $out = [];
        foreach (self::modifiers($floor) as $m) {
            foreach (config("layers.modifiers.{$m['key']}.effects") as $key => $value) {
                $out[$key] = match (true) {
                    is_array($value) => self::multiplyBy($out[$key] ?? [], $value),
                    is_bool($value) => $value,
                    in_array($key, ['enemy_regen', 'player_decay', 'thorns', 'enemy_front_shield'], true) => ($out[$key] ?? 0) + $value,
                    $key === 'rage_start' => max($out[$key] ?? 0, $value),
                    $key === 'enrage_after' => min($out[$key] ?? PHP_INT_MAX, $value),
                    default => ($out[$key] ?? 1) * $value,
                };
            }
        }

        return $out;
    }

    /**
     * @param  array<string, float>  $base
     * @param  array<string, float>  $factors
     * @return array<string, float>
     */
    private static function multiplyBy(array $base, array $factors): array
    {
        foreach ($factors as $k => $v) {
            $base[$k] = ($base[$k] ?? 1) * $v;
        }

        return $base;
    }
}
