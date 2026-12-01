<?php

return [
    'epoch' => '2026-12-01',   // start of season 1
    'weeks' => 6,
    'names' => ['Embers of the Rift', 'The Drowned Crown', 'Hollow Harvest', 'Iron Tide', 'Pale Lanterns', 'The Last Stair'],

    // New legendary hero each season: [name, class, faction]; the list cycles with a numeral suffix.
    'heroes' => [
        ['Auriel', 'mage', 'order'], ['Veyra', 'blade', 'exiles'], ['Kharos', 'guardian', 'deepborn'],
        ['Selka', 'marksman', 'ashen'], ['Oluun', 'warden', 'order'], ['Zemir', 'blade', 'deepborn'],
    ],

    'pass' => [
        'levels' => 50, 'points_per_level' => 100,
        'hero_level_premium' => 30, 'hero_level_free' => 50,   // the free track gets the hero too, just later
    ],

    'points' => ['quest' => 20, 'depth_floor' => 2, 'tower_floor' => 10, 'arena_win' => 5],
];
