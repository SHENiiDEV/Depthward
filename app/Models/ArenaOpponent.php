<?php

namespace App\Models;

use Database\Factories\ArenaOpponentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ArenaOpponent extends Model
{
    /** @use HasFactory<ArenaOpponentFactory> */
    use HasFactory;

    protected $fillable = ['user_id', 'name', 'emblem', 'style', 'bracket', 'power', 'units', 'finished'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['units' => 'array', 'finished' => 'boolean'];
    }
}
