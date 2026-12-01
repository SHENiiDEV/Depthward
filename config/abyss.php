<?php

return [
    'min_depth' => 100,   // rebirth is available from this floor

    // Permanent account-wide bonuses bought with Abyss Shards. Cost of the next level = 2 * (level + 1).
    'upgrades' => [
        'gold' => ['name' => 'Gold Hoard', 'per_level' => 0.05, 'max' => 20, 'text' => '+5% gold from fights and offline income per level'],
        'exp' => ['name' => 'Deep Wisdom', 'per_level' => 0.05, 'max' => 20, 'text' => '+5% hero experience per level'],
        'hp' => ['name' => 'Abyssal Vigor', 'per_level' => 0.02, 'max' => 20, 'text' => '+2% health for all heroes per level'],
        'atk' => ['name' => 'Abyssal Fury', 'per_level' => 0.02, 'max' => 20, 'text' => '+2% attack for all heroes per level'],
        'energy' => ['name' => 'Endless Reserves', 'per_level' => 5, 'max' => 10, 'text' => '+5 maximum energy per level'],
    ],
];
