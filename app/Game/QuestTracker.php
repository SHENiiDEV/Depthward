<?php

namespace App\Game;

use App\Models\DailyQuest;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class QuestTracker
{
    /** Adds progress to today's quest (capped at its goal). */
    public function bump(User $user, string $quest, int $amount = 1): void
    {
        $goal = config("modes.quests.$quest.goal");
        if ($goal === null || $amount < 1) {
            return;
        }

        $row = DailyQuest::where('user_id', $user->id)->whereDate('day', today())->where('quest', $quest)->first()
            ?? DailyQuest::create(['user_id' => $user->id, 'day' => today()->toDateString(), 'quest' => $quest]);
        $row->update(['progress' => min($goal, $row->progress + $amount)]);
    }

    /**
     * @return list<array{key: string, name: string, goal: int, progress: int, claimed: bool, reward: array{icon: string, amount: int}}>
     */
    public function today(User $user): array
    {
        $rows = DailyQuest::where('user_id', $user->id)->whereDate('day', today())->get()->keyBy('quest');

        return collect(config('modes.quests'))->map(fn (array $q, string $key) => [
            'key' => $key, 'name' => $q['name'], 'goal' => $q['goal'],
            'progress' => $rows[$key]->progress ?? 0, 'claimed' => $rows[$key]->claimed ?? false,
            'reward' => isset($q['crystals']) ? ['icon' => 'crystal', 'amount' => $q['crystals']] : ['icon' => 'gold', 'amount' => $q['gold']],
        ])->values()->all();
    }

    public function claimableCount(User $user): int
    {
        return collect($this->today($user))->filter(fn ($q) => ! $q['claimed'] && $q['progress'] >= $q['goal'])->count();
    }

    public function claim(User $user, string $quest): void
    {
        DB::transaction(function () use ($user, $quest) {
            $cfg = config("modes.quests.$quest") ?? abort(404);
            $row = DailyQuest::where('user_id', $user->id)->whereDate('day', today())->where('quest', $quest)->lockForUpdate()->first();

            if (! $row || $row->claimed || $row->progress < $cfg['goal']) {
                throw ValidationException::withMessages(['quest' => 'This reward is not available.']);
            }
            $row->update(['claimed' => true]);
            $user->increment('crystals', $cfg['crystals'] ?? 0);
            $user->increment('gold', $cfg['gold'] ?? 0);
            app(SeasonService::class)->addPoints($user, config('seasons.points.quest'));
        });
    }
}
