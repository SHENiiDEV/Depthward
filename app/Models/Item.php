<?php

namespace App\Models;

use App\Game\Economy;
use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    protected $fillable = ['user_id', 'user_hero_id', 'slot', 'rarity', 'stat', 'value', 'floor'];

    public static function drop(User $user, int $floor): self
    {
        $slot = config('progression.slots')[random_int(0, 3)];
        [$stat, $base] = config("progression.item_base.$slot");
        $roll = random_int(1, 100);
        $rarity = $floor >= 100 && $roll > 90 ? 'epic' : ($roll > 60 ? 'rare' : 'common');
        $mult = config("heroes.rarity.$rarity.mult");

        return self::create(['user_id' => $user->id, 'slot' => $slot, 'rarity' => $rarity, 'stat' => $stat,
            'value' => (int) round($base * $mult * max(1.0, config('balance.items.scale') * Economy::difficulty($floor))), 'floor' => $floor]);
    }
}
