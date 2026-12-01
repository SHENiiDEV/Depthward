<?php

return [
    'energy' => ['max' => 120, 'seconds_per_point' => 360],  // +1 per 6 minutes
    'offline' => ['cap_hours' => 8, 'min_minutes' => 5],  // rate: balance.offline_fights_per_hour
    'summon' => [
        'rates' => ['legendary' => 2, 'epic' => 10, 'rare' => 30, 'common' => 58],
        'pity' => 50,                    // a legendary is guaranteed by the 50th summon
        'crystals_per_scroll' => 30,
        'duplicate_gold' => 100,         // once a hero is already 5-star
        'max_stars' => 5,
    ],
    'skill' => ['max' => 5, 'ult_bonus' => 0.10],
    'slots' => ['weapon', 'armor', 'helm', 'ring'],
    'item_base' => ['weapon' => ['atk', 4], 'armor' => ['hp', 25], 'helm' => ['hp', 15], 'ring' => ['atk', 2]],
];
