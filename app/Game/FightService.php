<?php

namespace App\Game;

use App\Http\Controllers\GameController;
use App\Models\Item;
use App\Models\User;

class FightService
{
    public function squad(User $user): array
    {
        return $user->heroes()->with('items')->whereNotNull('slot')->orderBy('slot')->get()->map->toUnit()->all();
    }

    /**
     * Runs one fight and applies rewards. Caller must have checked floor <= depth + 1 and a non-empty squad.
     * Returns null when the player has not enough energy.
     */
    public function run(User $user, int $floor, array $squad): ?array
    {
        if (! $user->spendEnergy(GameController::energyCost($floor))) {
            return null;
        }

        $log = (new BattleSimulator)->simulate($squad, FloorGenerator::enemies($floor), random_int(1, 2147483646));
        $reward = 0;
        $exp = 0;
        $drops = [];

        if ($log['winner'] === 'attacker') {
            $reward = $floor * 10;
            $exp = $floor * 5;
            $user->increment('gold', $reward);
            $user->heroes()->whereNotNull('slot')->increment('exp', $exp);
            if (FloorGenerator::isBoss($floor)) {
                $drops[] = Item::drop($user, $floor)->only('slot', 'rarity', 'stat', 'value');
            }
            if ($floor === $user->depth + 1) {
                $user->forceFill(['depth' => $floor]);
            }
            $user->forceFill(['defeats_streak' => 0])->save();
        } else {
            $user->forceFill(['defeats_streak' => $user->defeats_streak + 1])->save();
        }

        app(QuestTracker::class)->bump($user, 'descent_wins', $log['winner'] === 'attacker' ? 1 : 0);

        return $log + ['title' => "Floor $floor", 'floor' => $floor, 'reward' => $reward, 'exp' => $exp, 'drops' => $drops, 'boss' => FloorGenerator::isBoss($floor)];
    }
}
