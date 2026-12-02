<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class PageController extends Controller
{
    public function home()
    {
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
        ]);
    }

    public function legal(string $page)
    {
        abort_unless(in_array($page, ['terms', 'privacy', 'refund'], true), 404);

        return Inertia::render('Legal', ['page' => $page]);
    }
}
