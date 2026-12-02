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

    public function test_landing_preview_summon_uses_the_games_rates_and_roster(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn ($page) => $page
            ->where('summon.rates', config('progression.summon.rates'))
            ->has('summon.pool', count(config('heroes.heroes')))
            ->where('summon.pool.0.key', array_key_first(config('heroes.heroes'))));
    }

    public function test_landing_explains_factions_season_and_rebirth_from_the_game_config(): void
    {
        $this->travelTo('2026-12-02');

        $this->get('/')->assertOk()->assertInertia(fn ($page) => $page
            ->where('factions.advantage', config('heroes.advantage'))
            ->where('season.number', 1)
            ->where('season.hero.name', config('seasons.heroes.0.0'))
            ->where('season.heroLevelPass', config('seasons.pass.hero_level_premium'))
            ->where('rebirth.minDepth', config('abyss.min_depth'))
            ->has('rebirth.upgrades', count(config('abyss.upgrades')))
            ->where('pace.offlineHours', config('progression.offline.cap_hours')));
    }

    public function test_pages_carry_a_social_preview_for_crawlers_that_do_not_run_scripts(): void
    {
        $this->get('/')->assertOk()
            ->assertSee('<meta property="og:image" content="'.asset('art/landing/og-image.jpg').'">', false)
            ->assertSee('<link rel="icon" href="/favicon.svg" type="image/svg+xml">', false);
    }
}
