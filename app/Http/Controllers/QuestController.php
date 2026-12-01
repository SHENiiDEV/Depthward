<?php

namespace App\Http\Controllers;

use App\Game\QuestTracker;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class QuestController extends Controller
{
    public function claim(Request $request, QuestTracker $quests, string $quest): RedirectResponse
    {
        $quests->claim($request->user(), $quest);

        return back()->with('status', 'Reward collected.');
    }
}
