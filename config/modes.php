<?php

return [
    'tower' => [
        // Tower floor n uses the enemy squad of descent floor n*2, modified by one of four fixed rules.
        'rules' => [
            ['name' => 'Iron Wall', 'text' => 'Enemy health ×1.6', 'hp' => 1.6, 'atk' => 1.0, 'spd' => 1.0],
            ['name' => 'Glass Cannons', 'text' => 'Enemy attack ×1.5, health ×0.7', 'hp' => 0.7, 'atk' => 1.5, 'spd' => 1.0],
            ['name' => 'Swift Strikes', 'text' => 'Enemy speed ×1.3', 'hp' => 1.0, 'atk' => 1.0, 'spd' => 1.3],
            ['name' => 'Bulwark & Barrage', 'text' => 'Enemy health and attack ×1.25', 'hp' => 1.25, 'atk' => 1.25, 'spd' => 1.0],
        ],
        'milestone' => 5, 'runes' => 1, 'milestone_runes' => 2, 'milestone_crystals' => 20,
    ],

    'arena' => [
        'attempts' => 5,
        'offered' => 3,
        // Share of offered rivals: 60% a bit weaker, 30% equal, 10% stronger.
        'brackets' => [
            'weaker' => ['chance' => 60, 'min' => 0.80, 'max' => 0.95, 'win' => 20, 'tokens' => 10],
            'equal' => ['chance' => 30, 'min' => 0.95, 'max' => 1.05, 'win' => 25, 'tokens' => 10],
            'stronger' => ['chance' => 10, 'min' => 1.10, 'max' => 1.25, 'win' => 35, 'tokens' => 15],
        ],
        'loss_rating' => 15, 'loss_tokens' => 3,
        'leagues' => ['Bronze' => 0, 'Silver' => 1100, 'Gold' => 1250, 'Platinum' => 1400, 'Diamond' => 1600, 'Master' => 1800],
        'endless_from' => 2000, 'endless_step' => 200,   // "Legend 1", "Legend 2", ... without an upper limit
        'tokens_per_scroll' => 20,
        'names' => ['Kira', 'Dorn', 'Vessa', 'Mordek', 'Ilya', 'Bram', 'Sella', 'Torvin', 'Nyx', 'Harken', 'Zora', 'Edric', 'Lysa', 'Grimm', 'Orin'],
        'titles' => ['Warden', 'Reaver', 'Seer', 'Captain', 'Exile', 'Pilgrim', 'Marshal'],
    ],

    'expedition' => [
        'attempts' => 3,
        'enemy_ratio' => 0.8,   // enemy floor = 80% of your depth
        // ISO weekday => reward. *_fights = worth that many won descent fights at your depth.
        'days' => [
            1 => ['name' => 'Gold Mines', 'text' => 'Gold', 'gold_fights' => 8],
            2 => ['name' => 'Training Grounds', 'text' => 'Experience for squad heroes', 'exp_fights' => 5],
            3 => ['name' => 'Rune Vault', 'text' => 'Runes', 'runes' => 2],
            4 => ['name' => 'Scroll Archive', 'text' => 'Summon scrolls', 'scrolls' => 2],
            5 => ['name' => 'Crystal Caves', 'text' => 'Crystals', 'crystals' => 40],
            6 => ['name' => 'Spoils Market', 'text' => 'Gold and experience', 'gold_fights' => 5, 'exp_fights' => 3],
            7 => ['name' => 'Boss Armory', 'text' => 'An equipment drop and a rune', 'item' => true, 'runes' => 1],
        ],
    ],

    'quests' => [
        'descent_wins' => ['name' => 'Win 3 descent fights', 'goal' => 3, 'crystals' => 20],
        'arena_fight' => ['name' => 'Fight once in the Arena', 'goal' => 1, 'crystals' => 15],
        'expedition' => ['name' => 'Run today\'s expedition', 'goal' => 1, 'crystals' => 15],
        'level_up' => ['name' => 'Level up a hero', 'goal' => 1, 'gold' => 300],
        'summon' => ['name' => 'Summon once', 'goal' => 1, 'crystals' => 10],
    ],
];
