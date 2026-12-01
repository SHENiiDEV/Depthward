<?php

namespace App\Models;

use Database\Factories\DailyQuestFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyQuest extends Model
{
    /** @use HasFactory<DailyQuestFactory> */
    use HasFactory;

    protected $fillable = ['user_id', 'day', 'quest', 'progress', 'claimed'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['day' => 'date:Y-m-d', 'claimed' => 'boolean'];
    }
}
