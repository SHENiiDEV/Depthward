<?php

namespace App\Models;

use App\Game\Stats;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserHero extends Model
{
    protected $fillable = ['user_id', 'hero_key', 'level', 'stars', 'slot'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Battle-ready unit definition. */
    public function toUnit(): array
    {
        return Stats::heroUnit($this->hero_key, $this->level, $this->stars, $this->slot ?? 0);
    }

    public function toArray(): array
    {
        [$name, $class, $faction, $rarity] = config("heroes.heroes.{$this->hero_key}");
        $u = $this->toUnit();

        return [
            'id' => $this->id, 'key' => $this->hero_key, 'name' => $name, 'class' => $class,
            'faction' => $faction, 'rarity' => $rarity, 'level' => $this->level, 'stars' => $this->stars,
            'slot' => $this->slot, 'hp' => $u['hp'], 'atk' => $u['atk'], 'spd' => $u['spd'], 'power' => Stats::power($u),
        ];
    }
}
