<?php

/*
 | Layer modifiers: every 50 floors a new layer starts with 1-2 of these rules (layer 0 has none, so the
 | opening layer stays learnable). The pick for a layer is deterministic and the same for every player.
 |
 | Effect keys (see BattleSimulator):
 |   enemy_hp / enemy_atk / enemy_spd   multipliers for the defending squad
 |   player_hp / player_atk             multipliers for the player's squad
 |   enemy_regen                        enemy health regained per second (share of max)
 |   player_decay                       player health lost per second (share of max)
 |   class_dmg                          damage multiplier by class, for both sides
 |   enemy_front_shield                 enemy front row starts with a shield (share of max health)
 |   rage_start                         everyone starts with this much rage
 |   thorns                             share of damage reflected to attackers hitting enemies
 |   no_heal                            all healing is disabled
 |   enrage_after / enrage_mult         enemies hit harder after this many ms
 |   first_strike                       enemies act before the player's squad
 |   back_row_dmg                       enemy damage multiplier against the player's back row
 |   enemy_rage_gain                    enemy rage gain multiplier
 */
return [
    'modifiers' => [
        'regenerating' => ['name' => 'Regenerating Foes', 'text' => 'Enemies heal 2% health every second', 'effects' => ['enemy_regen' => 0.02]],
        'arcane_surge' => ['name' => 'Arcane Surge', 'text' => 'Mages deal double damage', 'effects' => ['class_dmg' => ['mage' => 2.0]]],
        'shielded_vanguard' => ['name' => 'Shielded Vanguard', 'text' => 'Enemy front row starts with a 30% shield', 'effects' => ['enemy_front_shield' => 0.30]],
        'iron_hide' => ['name' => 'Iron Hide', 'text' => 'Enemy health +30%', 'effects' => ['enemy_hp' => 1.3]],
        'bloodlust' => ['name' => 'Bloodlust', 'text' => 'Enemy attack +25%', 'effects' => ['enemy_atk' => 1.25]],
        'swift_horde' => ['name' => 'Swift Horde', 'text' => 'Enemy speed +25%', 'effects' => ['enemy_spd' => 1.25]],
        'brittle_hearts' => ['name' => 'Brittle Hearts', 'text' => 'Your heroes have 20% less health', 'effects' => ['player_hp' => 0.8]],
        'withered_strikes' => ['name' => 'Withered Strikes', 'text' => 'Your heroes deal 15% less damage', 'effects' => ['player_atk' => 0.85]],
        'thorned_skin' => ['name' => 'Thorned Skin', 'text' => 'Enemies reflect 15% of damage taken', 'effects' => ['thorns' => 0.15]],
        'barren_ground' => ['name' => 'Barren Ground', 'text' => 'No healing for anyone', 'effects' => ['no_heal' => true]],
        'rage_fever' => ['name' => 'Rage Fever', 'text' => 'Everyone starts with 60 rage', 'effects' => ['rage_start' => 60]],
        'ambush' => ['name' => 'Ambush', 'text' => 'Enemies strike first', 'effects' => ['first_strike' => true]],
        'late_fury' => ['name' => 'Late Fury', 'text' => 'After 30 seconds enemies hit 60% harder', 'effects' => ['enrage_after' => 30000, 'enrage_mult' => 1.6]],
        'sharpshooters_curse' => ['name' => "Sharpshooter's Curse", 'text' => 'Marksmen deal 60% more damage', 'effects' => ['class_dmg' => ['marksman' => 1.6]]],
        'stone_guard' => ['name' => 'Stone Guard', 'text' => 'Guardians deal double damage', 'effects' => ['class_dmg' => ['guardian' => 2.0]]],
        'hunters_mark' => ['name' => "Hunter's Mark", 'text' => 'Enemies deal 40% more damage to your back row', 'effects' => ['back_row_dmg' => 1.4]],
        'twin_moons' => ['name' => 'Twin Moons', 'text' => 'Enemies: attack +40%, health -20%', 'effects' => ['enemy_atk' => 1.4, 'enemy_hp' => 0.8]],
        'cursed_ground' => ['name' => 'Cursed Ground', 'text' => 'Your heroes lose 1% health every second', 'effects' => ['player_decay' => 0.01]],
        'dark_chorus' => ['name' => 'Dark Chorus', 'text' => 'Enemies build rage twice as fast', 'effects' => ['enemy_rage_gain' => 2.0]],
        'veteran_foes' => ['name' => 'Veteran Foes', 'text' => 'Enemy health and attack +15%', 'effects' => ['enemy_hp' => 1.15, 'enemy_atk' => 1.15]],
    ],
];
