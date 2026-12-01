<?php

namespace App\Http\Controllers;

use App\Game\QuestTracker;
use App\Models\Item;
use App\Models\UserHero;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProgressController extends Controller
{
    private function fail(string $field, string $msg): never
    {
        throw ValidationException::withMessages([$field => $msg]);
    }

    private function hero(Request $request, int $id): UserHero
    {
        return $request->user()->heroes()->findOrFail($id);
    }

    /** Level axis: spends gold + the hero's own experience. */
    public function levelUp(Request $request, int $hero)
    {
        DB::transaction(function () use ($request, $hero) {
            $user = $request->user()->newQuery()->lockForUpdate()->find($request->user()->id);
            $h = $this->hero($request, $hero);
            if ($h->exp < $h->expNeeded()) {
                $this->fail('level', 'Not enough experience.');
            }
            if ($user->gold < $h->levelCost()) {
                $this->fail('level', 'Not enough gold.');
            }
            $user->decrement('gold', $h->levelCost());
            $h->update(['exp' => $h->exp - $h->expNeeded(), 'level' => $h->level + 1]);
        });

        app(QuestTracker::class)->bump($request->user(), 'level_up');

        return back()->with('status', 'Hero leveled up.');
    }

    /** Skill axis: spends runes; strengthens the ultimate. */
    public function skillUp(Request $request, int $hero)
    {
        DB::transaction(function () use ($request, $hero) {
            $user = $request->user()->newQuery()->lockForUpdate()->find($request->user()->id);
            $h = $this->hero($request, $hero);
            if ($h->skill_level >= config('progression.skill.max')) {
                $this->fail('skill', 'Skill is at maximum level.');
            }
            if ($user->runes < $h->skillCost()) {
                $this->fail('skill', 'Not enough runes.');
            }
            $user->decrement('runes', $h->skillCost());
            $h->increment('skill_level');
        });

        return back()->with('status', 'Skill upgraded.');
    }

    /** Equipment axis: one item per slot per hero. */
    public function equip(Request $request, int $item)
    {
        $data = $request->validate(['hero_id' => ['required', 'integer']]);
        $it = $request->user()->items()->findOrFail($item);
        $hero = $this->hero($request, $data['hero_id']);

        DB::transaction(function () use ($it, $hero) {
            Item::where('user_hero_id', $hero->id)->where('slot', $it->slot)->update(['user_hero_id' => null]);
            $it->update(['user_hero_id' => $hero->id]);
        });

        return back()->with('status', 'Item equipped.');
    }

    public function unequip(Request $request, int $item)
    {
        $request->user()->items()->findOrFail($item)->update(['user_hero_id' => null]);

        return back()->with('status', 'Item removed.');
    }

    public function claimOffline(Request $request)
    {
        $user = $request->user();
        $income = $user->pendingIncome();
        if ($income['gold'] > 0) {
            $user->increment('gold', $income['gold']);
        }
        $user->forceFill(['income_at' => now()])->save();

        return back();
    }
}
