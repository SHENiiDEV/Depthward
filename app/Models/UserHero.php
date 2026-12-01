<?php

namespace App\Models;

use App\Game\Stats;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserHero extends Model
{
    protected $fillable = ['user_id', 'hero_key', 'level', 'stars', 'slot', 'exp', 'skill_level'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }

    public function expNeeded(): int
    {
        return 50 * $this->level;
    }

    public function levelCost(): int
    {
        return 30 * $this->level;
    }

    public function skillCost(): int
    {
        return $this->skill_level;
    }

    /** Battle-ready unit definition (equipment and skill included). */
    public function toUnit(): array
    {
        $bonus = ['hp' => 0, 'atk' => 0];
        foreach ($this->items as $item) {
            $bonus[$item->stat] += $item->value;
        }

        return Stats::heroUnit($this->hero_key, $this->level, $this->stars, $this->slot ?? 0, $bonus, $this->skill_level);
    }

    public function toArray(): array
    {
        [$name, $class, $faction, $rarity] = config("heroes.heroes.{$this->hero_key}");
        $u = $this->toUnit();

        return [
            'id' => $this->id, 'key' => $this->hero_key, 'name' => $name, 'class' => $class,
            'faction' => $faction, 'rarity' => $rarity, 'level' => $this->level, 'stars' => $this->stars,
            'slot' => $this->slot, 'hp' => $u['hp'], 'atk' => $u['atk'], 'spd' => $u['spd'], 'power' => Stats::power($u),
            'exp' => $this->exp, 'expNeeded' => $this->expNeeded(), 'levelCost' => $this->levelCost(),
            'skill' => $this->skill_level, 'skillCost' => $this->skillCost(),
            'items' => $this->items->map->only('id', 'slot', 'rarity', 'stat', 'value')->values(),
        ];
    }
}
