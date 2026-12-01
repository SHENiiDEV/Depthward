<?php

namespace Tests\Feature;

use App\Game\Economy;
use App\Game\FightService;
use App\Game\FloorGenerator;
use App\Game\PlayerSimulation;
use App\Game\Stats;
use App\Game\Tower;
use App\Models\User;
use App\Payments\TestGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class BalanceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Design targets: the first wall shows up on day 2-3 and every wall takes 3-7 days of free farming
     * for a player who spends a full day of energy (three sessions).
     */
    public function test_free_player_meets_the_design_pacing(): void
    {
        $result = (new PlayerSimulation(240))->run(60, untilDepth: 151);
        $walls = PlayerSimulation::walls($result['cleared']);

        $this->assertLessThan(1.0, $result['cleared'][5], 'floors 2-5 should go by on the first day');
        $this->assertGreaterThanOrEqual(1.0, $walls[30]['arrived'], 'first wall too early');
        $this->assertLessThanOrEqual(3.0, $walls[30]['arrived'], 'first wall too late');
        foreach ($walls as $floor => $wall) {
            $this->assertNotNull($wall['days'], "wall $floor was never cleared");
            $this->assertGreaterThanOrEqual(3.0, $wall['days'], "wall $floor is too easy");
            $this->assertLessThanOrEqual(7.0, $wall['days'], "wall $floor is too hard");
        }
    }

    public function test_a_wall_is_a_gate_not_a_permanent_step(): void
    {
        $power = fn (int $floor) => Stats::squadPower(FloorGenerator::enemies($floor));

        foreach (array_keys(config('balance.enemy.walls')) as $wall) {
            $this->assertTrue(FloorGenerator::info($wall)['wall']);
            $this->assertGreaterThan($power($wall - 1) * 2, $power($wall));
            $this->assertLessThan($power($wall), $power($wall + 1));
        }
        $this->assertFalse(FloorGenerator::info(31)['wall']);
    }

    public function test_side_modes_do_not_inherit_wall_spikes(): void
    {
        $this->assertSame(FloorGenerator::enemies(30, withWall: false)[0]['hp'], Tower::enemies(15)[0]['hp']); // floor 15 rule leaves health as is
        $this->assertLessThan(Stats::squadPower(FloorGenerator::enemies(30)), Stats::squadPower(Tower::enemies(15)));
    }

    public function test_costs_and_rewards_grow_on_the_same_curve_as_difficulty(): void
    {
        $this->assertGreaterThan(Economy::fightGold(10) * 1.9, Economy::fightGold(20));
        $this->assertEqualsWithDelta(config('balance.hero.level_growth'), Economy::expNeeded(41) / Economy::expNeeded(40), 0.01);
        $this->assertGreaterThan(Economy::fightGold(49) * 1.4, Economy::fightGold(50)); // new layer
    }

    public function test_breakthrough_pack_gold_is_sized_to_the_current_depth(): void
    {
        Mail::fake();
        config(['payment.driver' => 'test']);
        $user = User::factory()->create(['depth' => 29, 'gold' => 0]);
        $order = $user->orders()->create(['product' => 'breakthrough_s', 'amount' => 299, 'currency' => 'EUR', 'status' => 'pending', 'gateway' => 'test', 'gateway_id' => 'test_bt']);

        $this->postJson('/payments/callback', ['order_id' => $order->id, 'status' => 'paid', 'gateway_id' => 'test_bt', 'signature' => TestGateway::sign($order->id, 'paid', 'test_bt')])->assertOk();

        $this->assertSame(30 * Economy::fightGold(29), $user->fresh()->gold);
    }

    public function test_defeat_reason_explains_walls_timeouts_and_power_gaps(): void
    {
        $lost = ['winner' => 'defender', 'duration' => 20000];
        $this->assertStringContainsString('wall', FightService::defeatReason($lost, 30, 100, 900));
        $this->assertStringContainsString('Time ran out', FightService::defeatReason(['duration' => 60000] + $lost, 31, 100, 100));
        $this->assertStringContainsString('Outmatched', FightService::defeatReason($lost, 31, 100, 200));
        $this->assertStringContainsString('close fight', FightService::defeatReason($lost, 31, 100, 105));
    }
}
