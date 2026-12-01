<?php

return [
    'classes' => [
        // hp / atk / spd (spd 100 = one action per second); ranged heroes may hit the back row.
        'guardian' => ['label' => 'Guardian', 'hp' => 140, 'atk' => 10, 'spd' => 80, 'ranged' => false],
        'blade' => ['label' => 'Blade', 'hp' => 100, 'atk' => 18, 'spd' => 100, 'ranged' => false],
        'marksman' => ['label' => 'Marksman', 'hp' => 80, 'atk' => 20, 'spd' => 110, 'ranged' => true],
        'mage' => ['label' => 'Mage', 'hp' => 75, 'atk' => 22, 'spd' => 95, 'ranged' => true],
        'warden' => ['label' => 'Warden', 'hp' => 95, 'atk' => 8, 'spd' => 90, 'ranged' => true],
    ],

    'factions' => ['order' => 'Order', 'exiles' => 'Exiles', 'deepborn' => 'Deepborn', 'ashen' => 'Ashen'],

    // Key beats value: +25% damage.
    'advantage' => ['order' => 'exiles', 'exiles' => 'deepborn', 'deepborn' => 'ashen', 'ashen' => 'order'],

    'rarity' => [
        'common' => ['label' => 'Common', 'mult' => 1.0],
        'rare' => ['label' => 'Rare', 'mult' => 1.15],
        'epic' => ['label' => 'Epic', 'mult' => 1.35],
        'legendary' => ['label' => 'Legendary', 'mult' => 1.6],
    ],

    'starter' => ['varyn', 'seren', 'halric'],

    'heroes' => [
        'varyn' => ['Varyn', 'guardian', 'order', 'rare'],
        'seren' => ['Seren', 'blade', 'order', 'common'],
        'halric' => ['Halric', 'marksman', 'order', 'common'],
        'lumen' => ['Lumen', 'mage', 'order', 'epic'],
        'thane' => ['Thane', 'warden', 'order', 'rare'],
        'brokk' => ['Brokk', 'guardian', 'exiles', 'common'],
        'kaelith' => ['Kaelith', 'blade', 'exiles', 'epic'],
        'orsa' => ['Orsa', 'marksman', 'exiles', 'rare'],
        'ysolt' => ['Ysolt', 'mage', 'exiles', 'common'],
        'neva' => ['Neva', 'warden', 'exiles', 'common'],
        'moru' => ['Moru', 'guardian', 'deepborn', 'rare'],
        'skarn' => ['Skarn', 'blade', 'deepborn', 'common'],
        'vael' => ['Vael', 'marksman', 'deepborn', 'epic'],
        'mirel' => ['Mirel', 'mage', 'deepborn', 'legendary'],
        'ondra' => ['Ondra', 'warden', 'deepborn', 'common'],
        'cinder' => ['Cinder', 'guardian', 'ashen', 'common'],
        'rhogar' => ['Rhogar', 'blade', 'ashen', 'rare'],
        'ashka' => ['Ashka', 'marksman', 'ashen', 'common'],
        'pyra' => ['Pyra', 'mage', 'ashen', 'rare'],
        'embris' => ['Embris', 'warden', 'ashen', 'legendary'],
    ],

    // Six biomes of the first circle (50 floors each). [name, class, faction] per slot role.
    'biomes' => [
        ['name' => 'Collapsed Halls', 'guardian' => ['Hall Guard', 'order'], 'blade' => ['Marauder', 'exiles'], 'marksman' => ['Marauder Archer', 'exiles'], 'mage' => ['Hedge Mage', 'order'], 'warden' => ['Camp Medic', 'exiles']],
        ['name' => 'Fungal Caverns', 'guardian' => ['Sporeback', 'deepborn'], 'blade' => ['Spore Stalker', 'deepborn'], 'marksman' => ['Spitter', 'ashen'], 'mage' => ['Mycelium Seer', 'deepborn'], 'warden' => ['Bloom Mother', 'deepborn']],
        ['name' => 'Drowned City', 'guardian' => ['Drowned Sentinel', 'deepborn'], 'blade' => ['Drowned', 'deepborn'], 'marksman' => ['Wreck Harpooner', 'exiles'], 'mage' => ['Tide Priest', 'order'], 'warden' => ['Brine Acolyte', 'deepborn']],
        ['name' => 'Deep Forges', 'guardian' => ['Slag Golem', 'ashen'], 'blade' => ['Forge Wraith', 'ashen'], 'marksman' => ['Ember Sniper', 'ashen'], 'mage' => ['Fire Spirit', 'ashen'], 'warden' => ['Anvil Priest', 'order']],
        ['name' => 'Bone Forest', 'guardian' => ['Ossuary Knight', 'order'], 'blade' => ['Skeleton Reaver', 'exiles'], 'marksman' => ['Bone Archer', 'exiles'], 'mage' => ['Lich Adept', 'deepborn'], 'warden' => ['Grave Keeper', 'ashen']],
        ['name' => 'Heart of the Rift', 'guardian' => ['Abyssal Bulwark', 'deepborn'], 'blade' => ['Rift Spawn', 'deepborn'], 'marksman' => ['Void Archer', 'exiles'], 'mage' => ['Maw Caller', 'ashen'], 'warden' => ['Whisperer', 'order']],
    ],
];
