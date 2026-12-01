<?php

namespace Database\Factories;

use App\Models\DailyQuest;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DailyQuest>
 */
class DailyQuestFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'day' => now()->toDateString(),
            'quest' => 'descent_wins',
            'progress' => 0,
            'claimed' => false,
        ];
    }
}
