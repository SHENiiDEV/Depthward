<?php

namespace Tests\Unit;

use App\Game\BattleSimulator;
use App\Game\FloorGenerator;
use App\Game\Stats;
use Tests\TestCase;

class BattleTest extends TestCase
{
    private function starter(): array
    {
        return collect(config('heroes.starter'))->map(fn ($k, $slot) => Stats::heroUnit($k, 1, 0, $slot))->all();
    }

    public function test_same_seed_gives_identical_log(): void
    {
        $sim = new BattleSimulator;
        $a = $sim->simulate($this->starter(), FloorGenerator::enemies(7), 12345);
        $b = $sim->simulate($this->starter(), FloorGenerator::enemies(7), 12345);
        $this->assertSame($a, $b);
        $this->assertNotSame($a['events'], $sim->simulate($this->starter(), FloorGenerator::enemies(7), 999)['events']);
    }

    public function test_battle_ends_within_60_seconds_and_defence_wins_on_timeout(): void
    {
        $r = (new BattleSimulator)->simulate($this->starter(), FloorGenerator::enemies(500), 1);
        $this->assertLessThanOrEqual(60000, $r['duration']);
        $this->assertSame('defender', $r['winner']);
    }

    public function test_starter_squad_always_clears_the_tutorial_floors(): void
    {
        for ($seed = 1; $seed <= 30; $seed++) {
            foreach ([1, 2, 3, 4] as $floor) {
                $r = (new BattleSimulator)->simulate($this->starter(), FloorGenerator::enemies($floor), $seed);
                $this->assertSame('attacker', $r['winner'], "floor $floor seed $seed");
            }
        }
    }

    public function test_floor_formula_and_bosses(): void
    {
        $this->assertEqualsWithDelta(1.07 ** 49, FloorGenerator::scale(49), 1e-9);
        $this->assertEqualsWithDelta(1.07 ** 50 * 1.5, FloorGenerator::scale(50), 1e-9);
        $this->assertTrue(FloorGenerator::isBoss(10));
        $this->assertFalse(FloorGenerator::isBoss(11));
        $this->assertSame(FloorGenerator::enemies(33), FloorGenerator::enemies(33));
        $this->assertStringStartsWith('Boss', FloorGenerator::enemies(10)[1]['name']);
        $this->assertSame(1, FloorGenerator::biomeIndex(51));
        $this->assertSame(0, FloorGenerator::biomeIndex(301));
    }

    public function test_faction_bonus(): void
    {
        $this->assertSame(['hp' => 0.10, 'atk' => 0.0], Stats::factionBonus($this->starter()));
    }
}
