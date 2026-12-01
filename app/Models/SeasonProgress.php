<?php

namespace App\Models;

use Database\Factories\SeasonProgressFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SeasonProgress extends Model
{
    /** @use HasFactory<SeasonProgressFactory> */
    use HasFactory;

    protected $table = 'season_progress';

    protected $fillable = ['user_id', 'season', 'points', 'premium', 'best_depth', 'claimed'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['premium' => 'boolean', 'claimed' => 'array'];
    }

    public function hasClaimed(string $track, int $level): bool
    {
        return in_array("$track:$level", $this->claimed ?? [], true);
    }
}
