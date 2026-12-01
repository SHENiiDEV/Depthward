<?php

namespace Tests\Feature;

use App\Game\Economy;
use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProgressionTest extends TestCase
{
    use RefreshDatabase;

    private function player(array $attrs = []): User
    {
        $u = User::factory()->create($attrs);
        $u->forceFill(['energy_at' => now(), 'income_at' => now()])->save();
        foreach (config('heroes.starter') as $slot => $key) {
            $u->heroes()->create(['hero_key' => $key, 'slot' => $slot]);
        }

        return $u->fresh();
    }

    public function test_fight_spends_energy_and_it_regenerates(): void
    {
        $u = $this->player();
        $this->actingAs($u)->post('/descent/fight', ['floor' => 1]);
        $this->assertSame(114, $u->fresh()->energyState()[0]);

        $this->travel(36)->minutes();
        $this->assertSame(120, $u->fresh()->energyState()[0]); // 6 points back, capped at 120
    }

    public function test_fight_is_refused_without_energy(): void
    {
        $u = $this->player();
        $u->forceFill(['energy' => 5, 'energy_at' => now()])->save();
        $this->actingAs($u)->post('/descent/fight', ['floor' => 1])->assertSessionHasErrors('floor');
        $this->assertSame(0, $u->fresh()->depth);
    }

    public function test_offline_income_is_capped_and_claimable_once(): void
    {
        $u = $this->player(['depth' => 10, 'gold' => 0]);
        $this->travel(2)->hours();
        $this->assertSame(['minutes' => 120, 'gold' => (int) floor(120 * Economy::offlineGoldPerMinute(10))], $u->fresh()->pendingIncome());

        $this->travel(20)->hours();
        $this->assertSame(480, $u->fresh()->pendingIncome()['minutes']); // 8h cap

        $this->actingAs($u)->post('/offline/claim');
        $capped = (int) floor(480 * Economy::offlineGoldPerMinute(10));
        $this->assertSame($capped, $u->fresh()->gold);
        $this->actingAs($u)->post('/offline/claim');
        $this->assertSame($capped, $u->fresh()->gold);
    }

    public function test_first_summon_is_free_and_epic(): void
    {
        $u = $this->player();
        $this->actingAs($u)->post('/summon', ['count' => 1])->assertSessionHas('summon', fn ($r) => $r[0]['rarity'] === 'epic');
        $u->refresh();
        $this->assertSame(10, $u->scrolls);
        $this->assertTrue((bool) $u->free_summon_used);
        $this->actingAs($u)->post('/summon', ['count' => 1]);
        $this->assertSame(9, $u->fresh()->scrolls);
    }

    public function test_legendary_is_guaranteed_by_the_50th_summon(): void
    {
        $u = $this->player(['pity' => 49, 'free_summon_used' => true]);
        $this->actingAs($u)->post('/summon', ['count' => 1])->assertSessionHas('summon', fn ($r) => $r[0]['rarity'] === 'legendary');
        $this->assertSame(0, $u->fresh()->pity);
    }

    public function test_ten_pull_has_rare_or_better_and_needs_scrolls(): void
    {
        $u = $this->player(['free_summon_used' => true, 'scrolls' => 10]);
        for ($i = 0; $i < 20; $i++) {
            $u->refresh()->forceFill(['scrolls' => 10, 'pity' => 0])->save();
            $this->actingAs($u)->post('/summon', ['count' => 10])->assertSessionHas('summon', function ($r) {
                return count($r) === 10 && collect($r)->contains(fn ($x) => $x['rarity'] !== 'common');
            });
        }
        $u->refresh()->forceFill(['scrolls' => 9])->save();
        $this->actingAs($u)->post('/summon', ['count' => 10])->assertSessionHasErrors('summon');
    }

    public function test_duplicate_summon_adds_a_star(): void
    {
        $u = $this->player(['free_summon_used' => true, 'pity' => 49]);
        // Own every legendary so the guaranteed pull must be a duplicate.
        foreach (config('heroes.heroes') as $key => $h) {
            if ($h[3] === 'legendary') {
                $u->heroes()->create(['hero_key' => $key]);
            }
        }
        $this->actingAs($u)->post('/summon', ['count' => 1])->assertSessionHas('summon', fn ($r) => ! $r[0]['new']);
        $this->assertSame(1, $u->heroes()->where('stars', 1)->count());
    }

    public function test_level_up_needs_exp_and_gold(): void
    {
        $u = $this->player(['gold' => 0]);
        $h = $u->heroes()->first();
        $this->actingAs($u)->post("/heroes/{$h->id}/level")->assertSessionHasErrors('level');
        $h->update(['exp' => Economy::expNeeded(1)]);
        $this->actingAs($u)->post("/heroes/{$h->id}/level")->assertSessionHasErrors('level'); // no gold
        $u->forceFill(['gold' => 100])->save();
        $this->actingAs($u)->post("/heroes/{$h->id}/level")->assertSessionHasNoErrors();
        $this->assertSame(2, $h->fresh()->level);
        $this->assertSame(0, $h->fresh()->exp);
        $this->assertSame(100 - Economy::levelCost(1), $u->fresh()->gold);
    }

    public function test_skill_up_spends_runes(): void
    {
        $u = $this->player(['runes' => 0]);
        $h = $u->heroes()->first();
        $this->actingAs($u)->post("/heroes/{$h->id}/skill")->assertSessionHasErrors('skill');
        $u->forceFill(['runes' => 3])->save();
        $this->actingAs($u)->post("/heroes/{$h->id}/skill")->assertSessionHasNoErrors();
        $this->assertSame(2, $h->fresh()->skill_level);
        $this->assertSame(2, $u->fresh()->runes);
    }

    public function test_equipment_replaces_slot_and_raises_stats(): void
    {
        $u = $this->player();
        $h = $u->heroes()->first();
        $before = $h->load('items')->toUnit()['atk'];
        $a = Item::create(['user_id' => $u->id, 'slot' => 'weapon', 'rarity' => 'common', 'stat' => 'atk', 'value' => 10, 'floor' => 10]);
        $b = Item::create(['user_id' => $u->id, 'slot' => 'weapon', 'rarity' => 'rare', 'stat' => 'atk', 'value' => 20, 'floor' => 10]);

        $this->actingAs($u)->post("/items/{$a->id}/equip", ['hero_id' => $h->id]);
        $this->actingAs($u)->post("/items/{$b->id}/equip", ['hero_id' => $h->id]);
        $this->assertNull($a->fresh()->user_hero_id);
        $this->assertSame($h->id, $b->fresh()->user_hero_id);
        $this->assertSame($before + 20, $h->fresh()->load('items')->toUnit()['atk']);
    }

    public function test_cannot_touch_another_players_hero_or_item(): void
    {
        $u = $this->player();
        $other = User::factory()->create();
        $oh = $other->heroes()->create(['hero_key' => 'lumen', 'exp' => 999]);
        $oi = Item::create(['user_id' => $other->id, 'slot' => 'ring', 'rarity' => 'common', 'stat' => 'atk', 'value' => 1, 'floor' => 1]);

        $this->actingAs($u)->post("/heroes/{$oh->id}/level")->assertNotFound();
        $this->actingAs($u)->post("/items/{$oi->id}/equip", ['hero_id' => $u->heroes()->first()->id])->assertNotFound();
    }

    public function test_boss_drop_generates_a_valid_item(): void
    {
        $u = $this->player();
        $item = Item::drop($u, 10);
        $this->assertContains($item->slot, config('progression.slots'));
        $this->assertGreaterThan(0, $item->value);
        $this->assertNull($item->user_hero_id);
    }

    public function test_summon_buy_scrolls_with_crystals(): void
    {
        $u = $this->player(['crystals' => 100]);
        $this->actingAs($u)->post('/summon/scrolls', ['count' => 4])->assertSessionHasErrors('summon');
        $this->actingAs($u)->post('/summon/scrolls', ['count' => 3]);
        $this->assertSame(10, $u->fresh()->crystals);
        $this->assertSame(13, $u->fresh()->scrolls);
    }
}
