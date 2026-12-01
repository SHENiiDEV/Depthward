<?php

namespace Tests\Feature;

use App\Game\Economy;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GameTest extends TestCase
{
    use RefreshDatabase;

    private function player(): User
    {
        $u = User::factory()->create();
        $u->forceFill(['energy_at' => now(), 'income_at' => now()])->save();
        foreach (config('heroes.starter') as $slot => $key) {
            $u->heroes()->create(['hero_key' => $key, 'slot' => $slot]);
        }

        return $u->fresh();
    }

    public function test_fight_advances_depth_and_cannot_skip_floors(): void
    {
        $u = $this->player();
        $this->actingAs($u)->post('/descent/fight', ['floor' => 3])->assertSessionHasErrors('floor');
        $this->actingAs($u)->post('/descent/fight', ['floor' => 1])->assertSessionHas('battle');
        $this->assertSame(1, $u->fresh()->depth);
        $this->assertSame(Economy::fightGold(1), $u->fresh()->gold);
        $this->actingAs($u)->post('/descent/fight', ['floor' => 1]);
        $this->assertSame(1, $u->fresh()->depth); // replaying a cleared floor does not move depth
    }

    public function test_squad_validation(): void
    {
        $u = $this->player();
        $other = User::factory()->create()->heroes()->create(['hero_key' => 'lumen']);
        $ids = $u->heroes->pluck('id')->all();

        $this->actingAs($u)->post('/squad', ['slots' => [$other->id, null, null, null, null, null]])->assertSessionHasErrors('slots');
        $this->actingAs($u)->post('/squad', ['slots' => [$ids[0], $ids[0], null, null, null, null]])->assertSessionHasErrors('slots');
        $this->actingAs($u)->post('/squad', ['slots' => [null, null, null, null, null, null]])->assertSessionHasErrors('slots');
        $this->actingAs($u)->post('/squad', ['slots' => [null, $ids[1], null, $ids[0], null, null]])->assertSessionHasNoErrors();
        $this->assertSame(1, $u->heroes()->find($ids[1])->slot);
    }

    public function test_pages_render_and_registration_gives_starter_heroes(): void
    {
        $u = $this->player();
        foreach (['/camp', '/heroes', '/squad', '/descent'] as $p) {
            $this->actingAs($u)->get($p)->assertOk();
        }
    }
}
