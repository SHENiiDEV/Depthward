<?php

namespace App\Http\Controllers;

use App\Game\SeasonService;
use Inertia\Inertia;

class PageController extends Controller
{
    public function home(SeasonService $seasons)
    {
        $season = $seasons->current();
        $classes = array_keys(config('heroes.classes'));

        return Inertia::render('Landing', [
            // The same enemy roster the game uses, one creature per class for each biome.
            'bestiary' => collect(config('heroes.biomes'))->map(fn (array $biome, int $i) => [
                'name' => $biome['name'],
                'floors' => [$i * 50 + 1, ($i + 1) * 50],
                'creatures' => collect($classes)->map(fn (string $class) => [
                    'name' => $biome[$class][0], 'class' => $class, 'faction' => $biome[$class][1],
                ])->values(),
            ])->values(),
            // A preview summon on the landing uses the game's own drop rates and roster.
            'summon' => [
                'rates' => config('progression.summon.rates'),
                'pool' => collect(config('heroes.heroes'))->map(fn (array $hero, string $key) => [
                    'key' => $key, 'name' => $hero[0], 'class' => $hero[1], 'faction' => $hero[2], 'rarity' => $hero[3],
                ])->values(),
            ],
            'factions' => [
                'labels' => config('heroes.factions'),
                'advantage' => config('heroes.advantage'),
            ],
            'season' => [
                'number' => $season['number'], 'name' => $season['name'], 'daysLeft' => $season['daysLeft'], 'hero' => $season['hero'],
                'heroLevelPass' => config('seasons.pass.hero_level_premium'), 'heroLevelFree' => config('seasons.pass.hero_level_free'),
                'weeks' => config('seasons.weeks'),
            ],
            'rebirth' => [
                'minDepth' => config('abyss.min_depth'),
                'upgrades' => collect(config('abyss.upgrades'))->map(fn (array $upgrade) => ['name' => $upgrade['name'], 'text' => $upgrade['text']])->values(),
            ],
            'pace' => [
                'offlineHours' => config('progression.offline.cap_hours'),
                'quests' => count(config('modes.quests')),
            ],
        ]);
    }

    public function legal(string $page)
    {
        abort_unless(in_array($page, ['terms', 'privacy', 'refund'], true), 404);

        return Inertia::render('Legal', ['page' => $page]);
    }
}
