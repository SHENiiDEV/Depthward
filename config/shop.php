<?php

/*
 | Prices are integer cents in PAYMENT_CURRENCY. `grants` are applied once per paid order.
 | Crystals are a virtual item: not withdrawable, not exchangeable for money, not transferable.
 */
return [
    'products' => [
        'starter' => ['name' => 'Starter Pack', 'group' => 'starter', 'price' => 199, 'once' => true,
            'grants' => ['epic_hero' => 1, 'crystals' => 500, 'scrolls' => 10]],
        'premium_30' => ['name' => 'Premium (30 days)', 'group' => 'premium', 'price' => 499,
            'grants' => ['premium_days' => 30]],
        'season_pass' => ['name' => 'Season Pass', 'group' => 'season', 'price' => 999, 'grants' => ['season_pass' => true]],
        'breakthrough_s' => ['name' => 'Breakthrough Pack', 'group' => 'breakthrough', 'price' => 299,
            'grants' => ['gold_fights' => 30, 'scrolls' => 5, 'runes' => 3]],
        'breakthrough_l' => ['name' => 'Breakthrough Pack XL', 'group' => 'breakthrough', 'price' => 499,
            'grants' => ['gold_fights' => 90, 'scrolls' => 10, 'runes' => 8]],
        'crystals_1' => ['name' => 'Handful of Crystals', 'group' => 'crystals', 'price' => 199, 'grants' => ['crystals' => 120]],
        'crystals_2' => ['name' => 'Pouch of Crystals', 'group' => 'crystals', 'price' => 499, 'grants' => ['crystals' => 320]],
        'crystals_3' => ['name' => 'Bag of Crystals', 'group' => 'crystals', 'price' => 999, 'grants' => ['crystals' => 700]],
        'crystals_4' => ['name' => 'Chest of Crystals', 'group' => 'crystals', 'price' => 1999, 'grants' => ['crystals' => 1500]],
        'crystals_5' => ['name' => 'Cart of Crystals', 'group' => 'crystals', 'price' => 3499, 'grants' => ['crystals' => 2700]],
        'crystals_6' => ['name' => 'Vault of Crystals', 'group' => 'crystals', 'price' => 4999, 'grants' => ['crystals' => 4000]],
    ],

    /*
     | Single items for a custom order. The player picks a number of steps of each; a step of crystals
     | is 10 crystals, a step of gold is the gold of 10 won fights at the player's depth.
     | Single prices are never better than the bundles above (checked by a test).
     */
    'custom' => [
        'items' => [
            'crystals' => ['label' => 'Crystals', 'step' => 10, 'cents_per_step' => 17, 'max_steps' => 1000],
            'gold' => ['label' => 'Gold', 'step' => 10, 'cents_per_step' => 30, 'max_steps' => 50, 'per_fight' => true],
            'scrolls' => ['label' => 'Summon scrolls', 'step' => 1, 'cents_per_step' => 50, 'max_steps' => 100],
            'runes' => ['label' => 'Runes', 'step' => 1, 'cents_per_step' => 40, 'max_steps' => 100],
        ],
        'min_total' => 100, // cents
    ],

    'coming_soon' => [],

    'premium' => ['energy_multiplier' => 1.5, 'daily_crystals' => 50, 'autofarm_max_fights' => 10],
    'offer' => ['defeats_streak' => 3, 'cooldown_hours' => 24],
];
