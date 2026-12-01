<?php

namespace Database\Factories;

use App\Models\ArenaOpponent;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ArenaOpponent>
 */
class ArenaOpponentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => 'Warden Kira',
            'emblem' => 'order',
            'style' => 'aggressor',
            'bracket' => 'equal',
            'power' => 100,
            'units' => [],
            'finished' => false,
        ];
    }
}
