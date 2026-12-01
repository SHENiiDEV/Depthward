<?php

namespace App\Game;

/**
 * Plays a free player day by day with the real battle engine, to tune config/balance.php.
 *
 * Model: a fixed squad of five heroes (no summons, stars, gear or side modes, so it is a conservative
 * lower bound), a daily energy budget, two offline-income claims a day, and a player who always fights
 * the deepest floor they win at least two times out of three, leveling heroes as soon as possible.
 */
class PlayerSimulation
{
    /** @var list<array{key: string, slot: int, level: int, exp: int}> */
    private array $heroes = [];

    private int $gold = 0;

    private int $depth = 0;

    private int $seed = 1;

    /** @var array<string, float> */
    private array $winRates = [];

    /** @var array<int, float> floor => fractional day it was first cleared */
    private array $clearedOn = [];

    /**
     * @param  list<string>  $lineup  hero keys for slots 0-4
     */
    public function __construct(
        private readonly int $energyPerDay = 240,
        array $lineup = ['varyn', 'seren', 'brokk', 'halric', 'lumen'],
    ) {
        foreach ($lineup as $slot => $key) {
            $this->heroes[] = ['key' => $key, 'slot' => $slot, 'level' => 1, 'exp' => 0];
        }
    }

    /**
     * @return array{days: list<array{day: int, depth: int, level: int, fights: int, wins: int}>, cleared: array<int, float>}
     */
    public function run(int $days, ?int $untilDepth = null): array
    {
        $report = [];
        for ($day = 1; $day <= $days; $day++) {
            $budget = $this->energyPerDay + ($day === 1 ? config('progression.energy.max') : 0);
            $energy = $budget;
            $fights = 0;
            $wins = 0;

            while (true) {
                $floor = $this->chooseFloor();
                $cost = Economy::energyCost($floor);
                if ($energy < $cost) {
                    break;
                }
                $energy -= $cost;
                $fights++;

                if ($this->fight($floor, $this->seed++)) {
                    $wins++;
                    $this->gold += Economy::fightGold($floor);
                    foreach ($this->heroes as &$hero) {
                        $hero['exp'] += Economy::fightExp($floor);
                    }
                    unset($hero);
                    if ($floor === $this->depth + 1) {
                        $this->depth = $floor;
                        $this->clearedOn[$floor] = round($day - 1 + ($budget - $energy) / $budget, 2);
                    }
                }
                $this->levelUp();
            }

            $this->gold += (int) floor(Economy::offlineGoldPerMinute($this->depth) * 16 * 60);
            $this->levelUp();
            $report[] = ['day' => $day, 'depth' => $this->depth, 'level' => min(array_column($this->heroes, 'level')), 'fights' => $fights, 'wins' => $wins];

            if ($untilDepth !== null && $this->depth >= $untilDepth) {
                break;
            }
        }

        return ['days' => $report, 'cleared' => $this->clearedOn];
    }

    /**
     * Days spent stuck in front of each wall: from clearing the floor before it to clearing the wall.
     *
     * @param  array<int, float>  $cleared
     * @return array<int, array{arrived: ?float, cleared: ?float, days: ?float}>
     */
    public static function walls(array $cleared): array
    {
        $out = [];
        foreach (array_keys(config('balance.enemy.walls')) as $wall) {
            $arrived = $cleared[$wall - 1] ?? null;
            $done = $cleared[$wall] ?? null;
            $out[$wall] = ['arrived' => $arrived, 'cleared' => $done, 'days' => $arrived !== null && $done !== null ? round($done - $arrived, 2) : null];
        }

        return $out;
    }

    private function chooseFloor(): int
    {
        $d = $this->depth;
        $candidates = array_values(array_unique(array_filter([$d + 1, $d, $d - 1, $d - 3, $d - 6, $d - 10, 1], fn (int $f) => $f >= 1)));
        foreach ($candidates as $floor) {
            if ($this->winRate($floor) >= 2 / 3) {
                return $floor;
            }
        }

        return 1;
    }

    private function winRate(int $floor): float
    {
        $key = $floor.'|'.implode(',', array_column($this->heroes, 'level'));

        return $this->winRates[$key] ??= (fn () => array_sum(array_map(fn (int $s) => $this->fight($floor, 1000 + $s) ? 1 : 0, [1, 2, 3])) / 3)();
    }

    private function fight(int $floor, int $seed): bool
    {
        $squad = array_map(fn (array $h) => Stats::heroUnit($h['key'], $h['level'], 0, $h['slot']), $this->heroes);
        $log = (new BattleSimulator)->simulate($squad, FloorGenerator::enemies($floor), $seed, Layer::effects($floor));

        return $log['winner'] === 'attacker';
    }

    private function levelUp(): void
    {
        do {
            $leveled = false;
            usort($this->heroes, fn ($a, $b) => $a['level'] <=> $b['level']);
            foreach ($this->heroes as &$hero) {
                $need = Economy::expNeeded($hero['level']);
                $cost = Economy::levelCost($hero['level']);
                if ($hero['exp'] >= $need && $this->gold >= $cost) {
                    $hero['exp'] -= $need;
                    $this->gold -= $cost;
                    $hero['level']++;
                    $leveled = true;
                }
            }
            unset($hero);
        } while ($leveled);
        usort($this->heroes, fn ($a, $b) => $a['slot'] <=> $b['slot']);
    }
}
