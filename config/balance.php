<?php

/*
 | Difficulty and economy curve. Run `php artisan game:simulate` after changing anything here:
 | it plays a free player day by day with the real battle engine and prints when each wall is reached and cleared.
 |
 | Enemy strength on floor n:  S(n) = growth^n * (1 + layer_step * floor(n/50))           (the design formula)
 | Enemy stats:                class base * S(n) * scale  (* opening_scale on floors 1-5, * elite past layer 6,
 |                             * the wall factor on a wall floor only)
 | Hero stats:                 class base * rarity * level_growth^(level-1) * (1 + star_bonus * stars)
 | Fight rewards (win):        reward_base * S(n)  -> rewards keep pace with difficulty
 | Level-up cost:              cost_base * level_growth^(level-1)
 */
return [
    'enemy' => [
        'growth' => 1.07,
        'layer_step' => 0.5,
        'scale' => 0.8,
        'opening_floors' => 5,
        'opening_scale' => 0.4,
        'elite' => 1.25,
        // Gate bosses: only the wall floor itself is harder. Beating it leaves the squad ahead of the curve.
        'walls' => [30 => 4.0, 60 => 4.0, 100 => 3.6, 150 => 3.3],
    ],

    'hero' => ['level_growth' => 1.05, 'star_bonus' => 0.15],

    'level' => ['exp' => 25, 'gold' => 5],

    'rewards' => ['exp' => 10, 'gold' => 15],

    // Offline income: gold worth this many won fights per hour at the current depth (8 h cap in progression.offline).
    'offline_fights_per_hour' => 2,

    'items' => ['scale' => 0.8],
];
