<?php

namespace App\Game;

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
        if (! $user->spendEnergy(Economy::energyCost($floor))) {
            return null;
        }

        $enemies = FloorGenerator::enemies($floor);
        $log = (new BattleSimulator)->simulate($squad, $enemies, random_int(1, 2147483646), Layer::effects($floor));
        $reward = 0;
        $exp = 0;
        $drops = [];

        if ($log['winner'] === 'attacker') {
            $reward = (int) round(Economy::fightGold($floor) * (1 + $user->abyssBonus('gold')));
            $exp = (int) round(Economy::fightExp($floor) * (1 + $user->abyssBonus('exp')));
            $user->increment('gold', $reward);
            $user->heroes()->whereNotNull('slot')->increment('exp', $exp);
            if (FloorGenerator::isBoss($floor)) {
                $drops[] = Item::drop($user, $floor)->only('slot', 'rarity', 'stat', 'value');
            }
            $newFloor = $floor === $user->depth + 1;
            if ($newFloor) {
                $user->forceFill(['depth' => $floor, 'max_depth' => max($user->max_depth, $floor)]);
            }
            $user->forceFill(['defeats_streak' => 0])->save();
            if ($newFloor) {
                $season = app(SeasonService::class);
                $season->addPoints($user, config('seasons.points.depth_floor'));
                $season->trackDepth($user);
            }
        } else {
            $user->forceFill(['defeats_streak' => $user->defeats_streak + 1])->save();
        }

        app(QuestTracker::class)->bump($user, 'descent_wins', $log['winner'] === 'attacker' ? 1 : 0);

        $reason = $log['winner'] === 'attacker' ? null : self::defeatReason($log, $floor, Stats::squadPower($squad), Stats::squadPower($enemies));

        return $log + ['reason' => $reason, 'title' => "Floor $floor", 'biome' => FloorGenerator::biomeIndex($floor), 'floor' => $floor, 'reward' => $reward, 'exp' => $exp, 'drops' => $drops, 'boss' => FloorGenerator::isBoss($floor), 'wall' => Economy::isWall($floor)];
    }

    /** Why a descent fight was lost, in words the defeat screen can show. */
    public static function defeatReason(array $log, int $floor, int $mine, int $theirs): string
    {
        return match (true) {
            Economy::isWall($floor) => "This floor is a wall: enemy power $theirs against your $mine. Farm earlier floors and level up your squad.",
            $log['duration'] >= BattleSimulator::LIMIT_MS => 'Time ran out — the defence wins on the timer. Your squad needs more damage.',
            $theirs > $mine * 1.2 => "Outmatched: enemy power $theirs against your $mine.",
            default => "A close fight (enemy power $theirs against your $mine). A different formation may win it.",
        };
    }
}
