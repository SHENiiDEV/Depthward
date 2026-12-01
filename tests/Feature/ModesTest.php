<?php

namespace Tests\Feature;

use App\Game\ArenaService;
use App\Game\Economy;
use App\Game\FightService;
use App\Game\FloorGenerator;
use App\Game\QuestTracker;
use App\Game\Stats;
use App\Game\Tower;
use App\Models\ArenaOpponent;
use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ModesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ThrottleRequests::class);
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
    private function weakUnits(): array
    {
        return collect(range(0, 4))->map(fn (int $slot) => ['name' => 'Dummy', 'class' => 'blade', 'faction' => 'ashen', 'slot' => $slot, 'hp' => 1, 'atk' => 1, 'spd' => 100])->all();
    }

    /** @return list<array<string, mixed>> */
    private function mightyUnits(): array
    {
        return collect(range(0, 4))->map(fn (int $slot) => ['name' => 'Titan', 'class' => 'guardian', 'faction' => 'ashen', 'slot' => $slot, 'hp' => 100000, 'atk' => 5000, 'spd' => 200])->all();
    }

    private function offer(User $user, array $units, string $bracket = 'equal'): ArenaOpponent
    {
        return ArenaOpponent::factory()->create(['user_id' => $user->id, 'units' => $units, 'bracket' => $bracket, 'power' => Stats::squadPower($units)]);
    }

    // ---- Tower of Trials ----

    public function test_tower_rules_cycle_and_are_fixed_per_floor(): void
    {
        $this->assertSame('Iron Wall', Tower::rule(1)['name']);
        $this->assertSame('Bulwark & Barrage', Tower::rule(4)['name']);
        $this->assertSame('Iron Wall', Tower::rule(5)['name']);
        $this->assertSame(Tower::enemies(7), Tower::enemies(7));
        $this->assertGreaterThan(Tower::enemies(1)[0]['hp'], Tower::enemies(100)[0]['hp']);
    }

    public function test_enemy_stats_stay_positive_on_extremely_deep_floors(): void
    {
        foreach ([FloorGenerator::enemies(5000), Tower::enemies(5000)] as $squad) {
            foreach ($squad as $unit) {
                $this->assertGreaterThan(0, $unit['hp']);
                $this->assertGreaterThan(0, $unit['atk']);
            }
        }
    }

    public function test_tower_rewards_runes_with_milestone_bonus(): void
    {
        $this->assertSame(['runes' => 1, 'crystals' => 0], Tower::reward(3));
        $this->assertSame(['runes' => 3, 'crystals' => 20], Tower::reward(5));
    }

    public function test_tower_victory_advances_and_pays_runes_without_energy(): void
    {
        $user = $this->player();
        $energyBefore = $user->energyState()[0];

        $this->actingAs($user)->post('/tower/fight')->assertSessionHas('battle', fn ($b) => $b['winner'] === 'attacker' && $b['lines'] === ['+1 runes']);

        $user->refresh();
        $this->assertSame(1, $user->tower_floor);
        $this->assertSame(1, $user->runes);
        $this->assertSame($energyBefore, $user->energyState()[0]);
    }

    public function test_tower_defeat_gives_nothing_and_keeps_the_floor(): void
    {
        $user = $this->player(['tower_floor' => 300]);

        $this->actingAs($user)->post('/tower/fight')->assertSessionHas('battle', fn ($b) => $b['winner'] === 'defender' && $b['lines'] === []);

        $user->refresh();
        $this->assertSame(300, $user->tower_floor);
        $this->assertSame(0, $user->runes);
    }

    public function test_tower_requires_a_squad(): void
    {
        $user = $this->player();
        $user->heroes()->update(['slot' => null]);
        $this->actingAs($user)->post('/tower/fight')->assertSessionHasErrors('tower');
    }

    // ---- Arena ----

    public function test_league_ladder_has_no_upper_limit(): void
    {
        $this->assertSame('Bronze', ArenaService::league(0)['name']);
        $this->assertSame('Silver', ArenaService::league(1100)['name']);
        $this->assertSame('Master', ArenaService::league(1999)['name']);
        $this->assertSame('Legend 1', ArenaService::league(2000)['name']);
        $this->assertSame('Legend 4', ArenaService::league(2600)['name']);
    }

    public function test_arena_offers_three_ai_rivals_scaled_to_player_power(): void
    {
        $user = $this->player();
        $power = Stats::squadPower(app(FightService::class)->squad($user));

        $this->actingAs($user)->get('/arena')->assertInertia(fn ($page) => $page->component('Arena')->has('opponents', 3));

        foreach (ArenaOpponent::where('user_id', $user->id)->get() as $rival) {
            $range = config("modes.arena.brackets.{$rival->bracket}");
            $this->assertEqualsWithDelta($power * ($range['min'] + $range['max']) / 2, $rival->power, $power * 0.15 + 3);
            $this->assertContains($rival->style, ['aggressor', 'defender', 'faction']);
            $this->assertNotEmpty($rival->name);
        }
        // The same rivals stay on offer until a fight is fought.
        $ids = ArenaOpponent::where('user_id', $user->id)->pluck('id')->all();
        $this->actingAs($user)->get('/arena');
        $this->assertSame($ids, ArenaOpponent::where('user_id', $user->id)->where('finished', false)->pluck('id')->all());
    }

    public function test_arena_rival_mix_is_mostly_weaker(): void
    {
        $user = $this->player();
        $counts = ['weaker' => 0, 'equal' => 0, 'stronger' => 0];
        for ($i = 0; $i < 200; $i++) {
            ArenaOpponent::where('user_id', $user->id)->delete();
            $this->actingAs($user)->get('/arena');
            foreach (ArenaOpponent::where('user_id', $user->id)->get() as $rival) {
                $counts[$rival->bracket]++;
            }
        }
        $this->assertGreaterThan($counts['equal'], $counts['weaker']);
        $this->assertGreaterThan($counts['stronger'], $counts['equal']);
        $this->assertEqualsWithDelta(0.6, $counts['weaker'] / 600, 0.08);
    }

    public function test_arena_win_gives_rating_tokens_and_uses_an_attempt(): void
    {
        $user = $this->player();
        $rival = $this->offer($user, $this->weakUnits(), 'stronger');

        $this->actingAs($user)->post('/arena/fight', ['opponent' => $rival->id])->assertSessionHas('battle', fn ($b) => $b['winner'] === 'attacker');

        $user->refresh();
        $this->assertSame(1035, $user->arena_rating);
        $this->assertSame(15, $user->arena_tokens);
        $this->assertSame(4, $user->dailyAttemptsLeft('arena'));
        $this->assertTrue($rival->fresh()->finished);
    }

    public function test_arena_loss_costs_rating_but_never_below_zero(): void
    {
        $user = $this->player(['arena_rating' => 5]);
        $rival = $this->offer($user, $this->mightyUnits());

        $this->actingAs($user)->post('/arena/fight', ['opponent' => $rival->id])->assertSessionHas('battle', fn ($b) => $b['winner'] === 'defender');

        $user->refresh();
        $this->assertSame(0, $user->arena_rating);
        $this->assertSame(3, $user->arena_tokens);
    }

    public function test_arena_allows_five_attempts_a_day_then_resets(): void
    {
        $user = $this->player();
        for ($i = 0; $i < 5; $i++) {
            $rival = $this->offer($user, $this->weakUnits());
            $this->actingAs($user)->post('/arena/fight', ['opponent' => $rival->id])->assertSessionHasNoErrors();
        }
        $rival = $this->offer($user, $this->weakUnits());
        $this->actingAs($user)->post('/arena/fight', ['opponent' => $rival->id])->assertSessionHasErrors('arena');
        $this->assertSame(0, $user->fresh()->dailyAttemptsLeft('arena'));

        $this->travel(1)->days();
        $this->assertSame(5, $user->fresh()->dailyAttemptsLeft('arena'));
    }

    public function test_arena_rival_cannot_be_reused_or_taken_from_another_player(): void
    {
        $user = $this->player();
        $rival = $this->offer($user, $this->weakUnits());
        $foreign = $this->offer(User::factory()->create(), $this->weakUnits());

        $this->actingAs($user)->post('/arena/fight', ['opponent' => $foreign->id])->assertNotFound();
        $this->actingAs($user)->post('/arena/fight', ['opponent' => $rival->id]);
        $this->actingAs($user)->post('/arena/fight', ['opponent' => $rival->id])->assertSessionHasErrors('arena');
        $this->assertSame(4, $user->fresh()->dailyAttemptsLeft('arena'));
    }

    public function test_arena_tokens_buy_scrolls(): void
    {
        $user = $this->player(['arena_tokens' => 45, 'scrolls' => 0]);
        $this->actingAs($user)->post('/arena/exchange', ['count' => 3])->assertSessionHasErrors('arena');
        $this->actingAs($user)->post('/arena/exchange', ['count' => 2])->assertSessionHasNoErrors();
        $this->assertSame(5, $user->fresh()->arena_tokens);
        $this->assertSame(2, $user->fresh()->scrolls);
    }

    // ---- Daily expeditions ----

    public function test_expedition_needs_a_cleared_floor(): void
    {
        $this->actingAs($this->player(['depth' => 0]))->post('/expeditions/fight')->assertSessionHasErrors('expedition');
    }

    public function test_monday_expedition_pays_gold_scaled_by_depth(): void
    {
        $this->travelTo(Carbon::parse('2026-12-07 12:00:00')); // Monday
        $user = $this->player(['depth' => 3, 'gold' => 0]);

        $gold = 8 * Economy::fightGold(3);
        $this->actingAs($user)->post('/expeditions/fight')->assertSessionHas('battle', fn ($b) => $b['winner'] === 'attacker' && $b['lines'] === ["+$gold gold"]);

        $this->assertSame($gold, $user->fresh()->gold);
    }

    public function test_each_weekday_has_its_own_reward(): void
    {
        $expect = ['2026-12-08' => 'exp', '2026-12-09' => 'runes', '2026-12-10' => 'scrolls', '2026-12-11' => 'crystals', '2026-12-12' => 'gold', '2026-12-13' => 'Dropped'];
        foreach ($expect as $date => $needle) {
            $this->travelTo(Carbon::parse("$date 12:00:00"));
            $user = $this->player(['depth' => 1]);
            $this->actingAs($user)->post('/expeditions/fight')->assertSessionHas('battle', fn ($b) => collect($b['lines'])->contains(fn ($l) => str_contains($l, $needle)));
        }
        $this->assertGreaterThan(0, Item::count()); // Sunday armory
    }

    public function test_expedition_defeat_still_spends_the_attempt_but_pays_nothing(): void
    {
        $this->travelTo(Carbon::parse('2026-12-07 12:00:00'));
        $user = $this->player(['depth' => 800, 'gold' => 0]); // far beyond the starter squad

        $this->actingAs($user)->post('/expeditions/fight')->assertSessionHas('battle', fn ($b) => $b['winner'] === 'defender' && $b['lines'] === []);

        $this->assertSame(0, $user->fresh()->gold);
        $this->assertSame(2, $user->fresh()->dailyAttemptsLeft('expedition'));
    }

    public function test_expedition_allows_three_attempts_a_day(): void
    {
        $user = $this->player(['depth' => 1]);
        for ($i = 0; $i < 3; $i++) {
            $this->actingAs($user)->post('/expeditions/fight')->assertSessionHasNoErrors();
        }
        $this->actingAs($user)->post('/expeditions/fight')->assertSessionHasErrors('expedition');
    }

    // ---- Daily quests ----

    public function test_quest_progress_is_capped_and_reward_is_claimed_once(): void
    {
        $user = $this->player(['crystals' => 0]);
        $quests = app(QuestTracker::class);
        $this->actingAs($user)->post('/quests/descent_wins/claim')->assertSessionHasErrors('quest'); // nothing done yet

        $quests->bump($user, 'descent_wins', 10);
        $this->actingAs($user)->post('/quests/descent_wins/claim')->assertSessionHasNoErrors();
        $this->actingAs($user)->post('/quests/descent_wins/claim')->assertSessionHasErrors('quest');

        $this->assertSame(20, $user->fresh()->crystals);
        $this->actingAs($user)->post('/quests/unknown/claim')->assertNotFound();
    }

    public function test_actions_advance_their_quests(): void
    {
        $user = $this->player(['gold' => 1000]);
        $this->actingAs($user)->post('/descent/fight', ['floor' => 1]);
        $user->heroes()->first()->update(['exp' => 100]);
        $this->actingAs($user)->post("/heroes/{$user->heroes()->first()->id}/level");
        $this->actingAs($user)->post('/summon', ['count' => 1]);

        $progress = collect(app(QuestTracker::class)->today($user))->pluck('progress', 'key');
        $this->assertSame(1, $progress['descent_wins']);
        $this->assertSame(1, $progress['level_up']);
        $this->assertSame(1, $progress['summon']);
    }

    public function test_quests_reset_each_day_and_raise_the_camp_red_dot(): void
    {
        $user = $this->player();
        app(QuestTracker::class)->bump($user, 'summon');
        $this->actingAs($user)->get('/camp')->assertInertia(fn ($page) => $page->where('badges.camp', true)->has('quests', 5));

        $this->travel(1)->days();
        $this->actingAs($user->fresh())->get('/camp')->assertInertia(fn ($page) => $page->where('badges.camp', false)->where('quests.4.progress', 0));
    }

    public function test_mode_pages_render(): void
    {
        $user = $this->player(['depth' => 2]);
        foreach (['/tower', '/arena', '/expeditions'] as $path) {
            $this->actingAs($user)->get($path)->assertOk();
        }
    }
}
