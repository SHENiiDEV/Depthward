<?php

namespace App\Game;

/** Tower of Trials: endless floors with fixed rules; rewards (runes) come only from first clears. */
class Tower
{
    /**
     * @return array{name: string, text: string, hp: float, atk: float, spd: float}
     */
    public static function rule(int $floor): array
    {
        $rules = config('modes.tower.rules');

        return $rules[($floor - 1) % count($rules)];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function enemies(int $floor): array
    {
        $rule = self::rule($floor);

        return array_map(fn (array $u) => [
            ...$u, 'hp' => (int) min(FloorGenerator::MAX_STAT, round($u['hp'] * $rule['hp'])), 'atk' => (int) min(FloorGenerator::MAX_STAT, round($u['atk'] * $rule['atk'])),
            'spd' => (int) round($u['spd'] * $rule['spd']),
        ], FloorGenerator::enemies(max(1, $floor * 2), withWall: false));
    }

    /**
     * @return array{runes: int, crystals: int}
     */
    public static function reward(int $floor): array
    {
        $cfg = config('modes.tower');
        $milestone = $floor % $cfg['milestone'] === 0;

        return ['runes' => $cfg['runes'] + ($milestone ? $cfg['milestone_runes'] : 0), 'crystals' => $milestone ? $cfg['milestone_crystals'] : 0];
    }

    /**
     * @return array<string, mixed>
     */
    public static function info(int $floor): array
    {
        $rule = self::rule($floor);

        return ['floor' => $floor, 'rule' => $rule['name'], 'text' => $rule['text'],
            'power' => Stats::squadPower(self::enemies($floor)), 'reward' => self::reward($floor)];
    }
}
