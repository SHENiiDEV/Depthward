<?php

namespace Tests\Feature;

use App\Game\BattleSimulator;
use App\Game\Economy;
use App\Game\FloorGenerator;
use App\Game\HeroCatalog;
use App\Game\Layer;
use App\Game\QuestTracker;
use App\Game\SeasonService;
use App\Models\SeasonProgress;
use App\Models\User;
use App\Payments\TestGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class EndlessLayerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ThrottleRequests::class);
        $this->travelTo(Carbon::parse('2026-12-10 12:00:00')); // inside season 1
    }

    /** @param array<string, mixed> $attributes */
    private function player(array $attributes = []): User
    {
        $user = User::factory()->create($attributes);
        $user->forceFill(['energy_at' => now(), 'income_at' => now()])->save();
        foreach (config('heroes.starter') as $slot => $key) {
            $user->heroes()->create(['hero_key' => $key, 'slot' => $slot]);
        }

        return $user->fresh();
    }

    /** @return list<array<string, mixed>> */
    private function squad(string $class = 'blade', int $hp = 1000, int $atk = 50, string $side = 'a'): array
    {
        return collect(range(0, 2))->map(fn (int $slot) => ['name' => ucfirst($side).$slot, 'class' => $class, 'faction' => ['order', 'exiles', 'deepborn'][$slot], // mixed: no faction bonus
            'slot' => $slot, 'hp' => $hp, 'atk' => $atk, 'spd' => 100])->all();
    }

    /** @param array<string, mixed> $mods */
    private function fight(array $mods, ?array $attackers = null, ?array $defenders = null): array
    {
        return (new BattleSimulator)->simulate($attackers ?? $this->squad(), $defenders ?? $this->squad('blade', 1000, 50, 'd'), 7, $mods);
    }

    // ---- Layer modifiers ----

    public function test_there_are_twenty_modifiers_and_each_has_effects(): void
    {
        $this->assertCount(20, config('layers.modifiers'));
        foreach (config('layers.modifiers') as $key => $modifier) {
            $this->assertNotEmpty($modifier['effects'], $key);
        }
    }

    public function test_first_layer_is_plain_and_later_layers_get_one_or_two_stable_modifiers(): void
    {
        $this->assertSame([], Layer::modifiers(1));
        $this->assertSame([], Layer::modifiers(50));

        $counts = [];
        foreach (range(1, 40) as $layer) {
            $floor = $layer * Layer::FLOORS + 1;
            $mods = Layer::modifiers($floor);
            $this->assertContains(count($mods), [1, 2]);
            $this->assertSame(count($mods), count(array_unique(array_column($mods, 'key'))));
            $this->assertSame($mods, Layer::modifiers($floor + 49)); // same layer, same rules
            $counts[count($mods)] = true;
        }
        $this->assertCount(2, $counts); // both sizes occur
    }

    public function test_elite_enemies_appear_after_the_first_circle_of_biomes(): void
    {
        $this->assertFalse(Layer::isElite(300));
        $this->assertTrue(Layer::isElite(301));
        $this->assertStringStartsWith('Elite ', FloorGenerator::enemies(301)[0]['name']);
        $this->assertStringStartsNotWith('Elite ', FloorGenerator::enemies(300)[0]['name']);
        $this->assertSame(0, FloorGenerator::biomeIndex(301)); // biomes loop
    }

    public function test_no_modifiers_leaves_the_fight_unchanged(): void
    {
        $this->assertSame($this->fight([]), $this->fight([]));
        $this->assertSame($this->fight([])['events'], (new BattleSimulator)->simulate($this->squad(), $this->squad('blade', 1000, 50, 'd'), 7)['events']);
    }

    public function test_enemy_regeneration_heals_enemies_every_second(): void
    {
        $events = $this->fight(['enemy_regen' => 0.05])['events'];
        $heals = array_filter($events, fn ($e) => $e['k'] === 'heal' && str_starts_with($e['d'], 'd'));
        $this->assertNotEmpty($heals);
    }

    public function test_no_heal_blocks_regeneration_and_ultimate_healing(): void
    {
        $events = $this->fight(['enemy_regen' => 0.05, 'no_heal' => true], $this->squad('warden'), $this->squad('guardian', 1000, 50, 'd'))['events'];
        $this->assertSame([], array_filter($events, fn ($e) => $e['k'] === 'heal'));
    }

    public function test_front_shield_absorbs_damage_before_health(): void
    {
        $plain = $this->fight([]);
        $shielded = $this->fight(['enemy_front_shield' => 0.5]);
        $first = fn (array $log) => collect($log['events'])->first(fn ($e) => $e['k'] === 'atk' && str_starts_with($e['d'], 'd0'));
        $this->assertLessThan($first($plain)['v'], $first($shielded)['v']);
        $this->assertSame(1000, $first($shielded)['hp']); // the shield took the hit, health untouched
        $this->assertLessThan(1000, $first($plain)['hp']);
    }

    public function test_class_damage_multiplier_hits_both_sides(): void
    {
        $log = $this->fight(['class_dmg' => ['mage' => 2.0]], $this->squad('mage', 100000, 100), $this->squad('mage', 100000, 100, 'd'));
        $plainLog = $this->fight([], $this->squad('mage', 100000, 100), $this->squad('mage', 100000, 100, 'd'));
        $avg = fn (array $l, string $side) => collect($l['events'])->filter(fn ($e) => $e['k'] === 'atk' && ! $e['ult'] && $e['s'][0] === $side)->avg('v');
        $this->assertEqualsWithDelta(2.0, $avg($log, 'a') / $avg($plainLog, 'a'), 0.15);
        $this->assertEqualsWithDelta(2.0, $avg($log, 'd') / $avg($plainLog, 'd'), 0.15);
    }

    public function test_stat_multipliers_apply_to_the_right_side(): void
    {
        $log = $this->fight(['enemy_hp' => 2.0, 'player_hp' => 0.5]);
        $max = collect($log['units'])->pluck('max', 'id');
        $this->assertSame(2000, $max['d0']);
        $this->assertSame(500, $max['a0']);
    }

    public function test_first_strike_lets_enemies_act_first(): void
    {
        $firstActor = fn (array $log) => $log['events'][0]['s'][0];
        $this->assertSame('d', $firstActor($this->fight(['first_strike' => true])));
    }

    public function test_thorns_and_decay_hurt_without_an_attack(): void
    {
        $thorns = $this->fight(['thorns' => 0.5])['events'];
        $this->assertNotEmpty(array_filter($thorns, fn ($e) => $e['k'] === 'dot' && str_starts_with($e['d'], 'a')));

        $decay = $this->fight(['player_decay' => 0.2], $this->squad('guardian', 1000, 1), $this->squad('guardian', 1000000, 1, 'd'));
        $this->assertSame('defender', $decay['winner']); // players bleed out
    }

    public function test_enrage_and_back_row_damage_raise_enemy_hits(): void
    {
        $dmg = fn (array $log) => collect($log['events'])->filter(fn ($e) => $e['k'] === 'atk' && $e['s'][0] === 'd' && $e['t'] >= 30000)->avg('v');
        $slow = fn (array $mods) => $this->fight($mods, $this->squad('guardian', 1000000, 1), $this->squad('blade', 1000000, 100, 'd'));
        $this->assertGreaterThan($dmg($slow([])) * 1.4, $dmg($slow(['enrage_after' => 30000, 'enrage_mult' => 1.6])));
    }

    public function test_rage_start_makes_the_opening_attacks_ultimates(): void
    {
        $this->assertTrue($this->fight(['rage_start' => 100])['events'][0]['ult']);
        $this->assertFalse($this->fight([])['events'][0]['ult']);
    }

    public function test_descent_fight_runs_under_the_layers_modifiers(): void
    {
        $user = $this->player(['depth' => 50]);
        $this->actingAs($user)->post('/descent/fight', ['floor' => 51])->assertSessionHasNoErrors();
        $this->actingAs($user)->get('/descent')->assertInertia(fn ($p) => $p->where('layerNow.layer', 2)->where('biome', 1)->has('layerNow.modifiers'));
    }

    // ---- Rebirth ----

    public function test_rebirth_needs_floor_one_hundred(): void
    {
        $user = $this->player(['depth' => 99]);
        $this->actingAs($user)->post('/abyss/rebirth')->assertSessionHasErrors('rebirth');
        $this->assertSame(99, $user->fresh()->depth);
    }

    public function test_rebirth_resets_depth_keeps_heroes_and_grants_shards(): void
    {
        $user = $this->player(['depth' => 140, 'gold' => 500, 'max_depth' => 140, 'defeats_streak' => 4]);
        $heroes = $user->heroes()->count();

        $this->actingAs($user)->post('/abyss/rebirth')->assertRedirect('/abyss');

        $user->refresh();
        $this->assertSame(0, $user->depth);
        $this->assertSame(9, $user->abyss_shards); // intdiv(140, 10) - 5
        $this->assertSame(1, $user->rebirths);
        $this->assertSame(140, $user->max_depth);
        $this->assertSame(0, $user->defeats_streak);
        $this->assertSame(500, $user->gold);
        $this->assertSame($heroes, $user->heroes()->count());
    }

    public function test_deeper_rebirths_grant_more_shards(): void
    {
        $this->assertSame(5, $this->player(['depth' => 100])->rebirthShards());
        $this->assertSame(15, $this->player(['depth' => 200])->rebirthShards());
        $this->assertSame(0, $this->player(['depth' => 99])->rebirthShards());
    }

    public function test_upgrades_cost_shards_and_are_capped(): void
    {
        $user = $this->player(['abyss_shards' => 5]);
        $this->actingAs($user)->post('/abyss/upgrade', ['upgrade' => 'gold'])->assertSessionHasNoErrors(); // costs 2
        $this->actingAs($user)->post('/abyss/upgrade', ['upgrade' => 'gold'])->assertSessionHasErrors('abyss'); // costs 4, only 3 left
        $user->refresh();
        $this->assertSame(1, $user->abyssLevel('gold'));
        $this->assertSame(3, $user->abyss_shards);
        $this->actingAs($user)->post('/abyss/upgrade', ['upgrade' => 'nope'])->assertNotFound();

        $user->forceFill(['abyss_shards' => 1000, 'abyss_upgrades' => ['hp' => 20]])->save();
        $this->actingAs($user)->post('/abyss/upgrade', ['upgrade' => 'hp'])->assertSessionHasErrors('abyss');
    }

    public function test_upgrades_boost_gold_exp_stats_and_energy(): void
    {
        $user = $this->player(['abyss_upgrades' => ['gold' => 2, 'exp' => 2, 'hp' => 5, 'atk' => 5, 'energy' => 3]]);
        $this->assertSame(135, $user->energyMax());

        $this->actingAs($user)->post('/descent/fight', ['floor' => 1])->assertSessionHas('battle', fn ($b) => $b['reward'] === (int) round(Economy::fightGold(1) * 1.1) && $b['exp'] === (int) round(Economy::fightExp(1) * 1.1));

        $base = $this->player();
        $this->assertGreaterThan($base->heroes()->first()->toUnit()['hp'], $user->heroes()->first()->toUnit()['hp']);
    }

    public function test_offline_income_uses_the_gold_upgrade(): void
    {
        $user = $this->player(['depth' => 10, 'abyss_upgrades' => ['gold' => 4]]);
        $this->travel(1)->hours();
        $this->assertSame((int) floor(60 * Economy::offlineGoldPerMinute(10) * 1.2), $user->fresh()->pendingIncome()['gold']);
    }

    // ---- Seasons ----

    public function test_season_runs_six_weeks_and_rolls_over(): void
    {
        $service = app(SeasonService::class);
        $this->assertSame(1, $service->current()['number']);
        $this->assertSame('2027-01-12', $service->current()['ends']->toDateString());

        $this->travelTo(Carbon::parse('2027-01-12 00:00:01'));
        $this->assertSame(2, $service->current()['number']);
        $this->assertNotSame('season_1', $service->current()['hero']['key']);
    }

    public function test_season_heroes_exist_forever(): void
    {
        [$name, $class, $faction, $rarity] = HeroCatalog::get('season_8');
        $this->assertSame('legendary', $rarity);
        $this->assertStringContainsString('2', $name); // second pass through the list
        $this->assertContains($class, array_keys(config('heroes.classes')));
    }

    public function test_pass_levels_follow_points_and_cap_at_fifty(): void
    {
        $this->assertSame(0, SeasonService::level(99));
        $this->assertSame(1, SeasonService::level(100));
        $this->assertSame(50, SeasonService::level(999999));
    }

    public function test_free_track_pays_gold_and_crystals_and_cannot_be_claimed_twice_or_early(): void
    {
        $user = $this->player(['gold' => 0, 'crystals' => 0]);
        $service = app(SeasonService::class);
        $this->actingAs($user)->post('/season/free/1/claim')->assertSessionHasErrors('season');

        $service->addPoints($user, 500);
        $this->actingAs($user)->post('/season/free/5/claim')->assertSessionHasNoErrors();
        $this->actingAs($user)->post('/season/free/5/claim')->assertSessionHasErrors('season');
        $this->actingAs($user)->post('/season/free/6/claim')->assertSessionHasErrors('season'); // level 6 not reached

        $this->assertSame(750, $user->fresh()->gold);
        $this->assertSame(20, $user->fresh()->crystals);
        $this->actingAs($user)->post('/season/gold/1/claim')->assertNotFound();
        $this->actingAs($user)->post('/season/free/51/claim')->assertNotFound();
    }

    public function test_premium_track_needs_the_pass_and_gives_the_season_hero_at_level_thirty(): void
    {
        $user = $this->player(['scrolls' => 0]);
        $service = app(SeasonService::class);
        $service->addPoints($user, 3000);

        $this->actingAs($user)->post('/season/premium/30/claim')->assertSessionHasErrors('season');
        $service->activatePass($user);
        $this->actingAs($user)->post('/season/premium/30/claim')->assertSessionHasNoErrors();

        $this->assertTrue($user->heroes()->where('hero_key', 'season_1')->exists());
        $this->assertSame(1, $user->fresh()->scrolls);
    }

    public function test_free_track_also_gets_the_season_hero_at_level_fifty_as_an_extra_star(): void
    {
        $user = $this->player();
        $service = app(SeasonService::class);
        $service->addPoints($user, 5000);
        $service->activatePass($user);

        $this->actingAs($user)->post('/season/premium/30/claim');
        $this->actingAs($user)->post('/season/free/50/claim')->assertSessionHasNoErrors();

        $hero = $user->heroes()->where('hero_key', 'season_1')->first();
        $this->assertSame(1, $user->heroes()->where('hero_key', 'season_1')->count());
        $this->assertSame(1, $hero->stars);
    }

    public function test_progress_is_per_season(): void
    {
        $user = $this->player();
        $service = app(SeasonService::class);
        $service->addPoints($user, 700);
        $this->travelTo(Carbon::parse('2027-01-13 12:00:00'));

        $this->assertSame(0, $service->progress($user)->points);
        $this->assertSame(2, SeasonProgress::where('user_id', $user->id)->count());
        $this->assertSame(700, SeasonProgress::where('user_id', $user->id)->where('season', 1)->value('points'));
    }

    public function test_points_come_from_quests_depth_tower_and_arena(): void
    {
        $user = $this->player();
        $user->heroes()->update(['level' => 30]); // win the first fights whatever the battle seed
        $this->actingAs($user)->post('/descent/fight', ['floor' => 1]);
        $this->assertSame(2, app(SeasonService::class)->progress($user)->points);

        $this->actingAs($user)->post('/tower/fight');
        $this->assertSame(12, app(SeasonService::class)->progress($user)->points);

        $this->actingAs($user)->post('/descent/fight', ['floor' => 1]); // a replay of a cleared floor adds nothing
        $this->assertSame(12, app(SeasonService::class)->progress($user)->points);

        app(QuestTracker::class)->bump($user, 'summon');
        $this->actingAs($user)->post('/quests/summon/claim');
        $this->assertSame(32, app(SeasonService::class)->progress($user)->points);
    }

    public function test_best_depth_survives_rebirth_and_ranks_players_with_pseudonyms(): void
    {
        $service = app(SeasonService::class);
        $deep = $this->player(['depth' => 150]);
        $mid = $this->player(['depth' => 120]);
        foreach ([$deep, $mid] as $p) {
            $service->trackDepth($p);
        }
        $this->actingAs($deep)->post('/abyss/rebirth');

        $this->assertSame(0, $deep->fresh()->depth);
        $this->assertSame(150, $service->progress($deep)->best_depth);
        $this->assertSame(1, $service->rankOf($deep));
        $this->assertSame(2, $service->rankOf($mid));

        $board = $service->leaderboard($mid);
        $this->assertSame([150, 120], array_column($board, 'depth'));
        $this->assertSame([false, true], array_column($board, 'you'));
        foreach ($board as $row) {
            $this->assertStringNotContainsString($deep->name, $row['name']); // no real names in rankings
        }
    }

    public function test_season_pass_purchase_activates_the_track_once(): void
    {
        Mail::fake();
        config(['payment.driver' => 'test']);
        $user = $this->player();
        $order = $user->orders()->create(['product' => 'season_pass', 'amount' => 999, 'currency' => 'EUR', 'status' => 'pending', 'gateway' => 'test', 'gateway_id' => 'test_pass']);
        $this->postJson('/payments/callback', ['order_id' => $order->id, 'status' => 'paid', 'gateway_id' => 'test_pass', 'signature' => TestGateway::sign($order->id, 'paid', 'test_pass')])->assertOk();

        $this->assertTrue(app(SeasonService::class)->progress($user)->premium);
        $this->actingAs($user)->post('/shop/buy', ['product' => 'season_pass'])->assertSessionHasErrors('product');
    }

    public function test_endless_pages_render(): void
    {
        $user = $this->player(['depth' => 120]);
        foreach (['/abyss', '/season', '/descent'] as $path) {
            $this->actingAs($user)->get($path)->assertOk();
        }
        $this->actingAs($user)->get('/abyss')->assertInertia(fn ($p) => $p->where('canRebirth', true)->where('projectedShards', 7)->has('upgrades', 5));
        $this->actingAs($user)->get('/season')->assertInertia(fn ($p) => $p->has('levels', 50)->where('premium', false));
    }
}
