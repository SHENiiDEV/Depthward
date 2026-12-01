<?php

namespace App\Game;

/** Single source of truth for the difficulty and reward curve (see config/balance.php). */
class Economy
{
    /** Smooth difficulty S(n) = growth^n * (1 + layer_step * floor(n/50)), without walls. */
    public static function difficulty(int $floor): float
    {
        $cfg = config('balance.enemy');

        return $cfg['growth'] ** $floor * (1 + $cfg['layer_step'] * intdiv($floor, 50));
    }

    public static function wallFactor(int $floor): float
    {
        return (float) (config('balance.enemy.walls')[$floor] ?? 1.0);
    }

    public static function isWall(int $floor): bool
    {
        return self::wallFactor($floor) > 1.0;
    }

    /** Multiplier applied to class base stats of the enemies on a floor. */
    public static function enemyMultiplier(int $floor, bool $withWall = true): float
    {
        $cfg = config('balance.enemy');
        $k = self::difficulty($floor) * ($floor <= $cfg['opening_floors'] ? $cfg['opening_scale'] : $cfg['scale']);
        $k *= Layer::isElite($floor) ? $cfg['elite'] : 1.0;

        return $withWall ? $k * self::wallFactor($floor) : $k;
    }

    public static function heroLevelMultiplier(int $level): float
    {
        return config('balance.hero.level_growth') ** ($level - 1);
    }

    public static function expNeeded(int $level): int
    {
        return (int) round(config('balance.level.exp') * self::heroLevelMultiplier($level));
    }

    public static function levelCost(int $level): int
    {
        return (int) round(config('balance.level.gold') * self::heroLevelMultiplier($level));
    }

    public static function fightGold(int $floor): int
    {
        return (int) round(config('balance.rewards.gold') * self::difficulty($floor));
    }

    public static function fightExp(int $floor): int
    {
        return (int) round(config('balance.rewards.exp') * self::difficulty($floor));
    }

    /** Offline gold per minute at a depth. */
    public static function offlineGoldPerMinute(int $depth): float
    {
        return $depth < 1 ? 0.0 : self::fightGold($depth) * config('balance.offline_fights_per_hour') / 60;
    }

    /** 6 energy early, up to 10 on deep floors. */
    public static function energyCost(int $floor): int
    {
        return 6 + min(4, intdiv($floor - 1, 25));
    }
}
