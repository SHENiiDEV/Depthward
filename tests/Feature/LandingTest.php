<?php

namespace Tests\Feature;

use Tests\TestCase;

class LandingTest extends TestCase
{
    public function test_landing_shows_the_games_bestiary_one_creature_per_class_for_each_layer(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn ($page) => $page->component('Landing')
            ->has('bestiary', count(config('heroes.biomes')))
            ->where('bestiary.0.name', config('heroes.biomes.0.name'))
            ->where('bestiary.1.floors', [51, 100])
            ->has('bestiary.5.creatures', count(config('heroes.classes')))
            ->where('bestiary.3.creatures.0.name', config('heroes.biomes.3.guardian.0')));
    }
}
