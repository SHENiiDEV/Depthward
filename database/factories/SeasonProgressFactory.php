<?php

namespace Database\Factories;

use App\Models\SeasonProgress;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SeasonProgress>
 */
class SeasonProgressFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'season' => 1,
            'points' => 0,
            'premium' => false,
            'best_depth' => 0,
            'claimed' => [],
        ];
    }
}
