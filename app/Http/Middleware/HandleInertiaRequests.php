<?php

namespace App\Http\Middleware;

use App\Game\QuestTracker;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();
        [$energy, $rem] = $user ? $user->energyState() : [0, 0];

        return [
            ...parent::share($request),
            'app' => ['name' => config('app.name')],
            'company' => [
                'name' => config('company.name'),
                'address' => config('company.address'),
                'regNumber' => config('company.reg_number'),
                'email' => config('company.email'),
                'documentsVersion' => config('company.documents_version'),
            ],
            'auth' => ['user' => $user ? [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'verified' => $user->hasVerifiedEmail(),
            ] : null],
            'resources' => $user ? [
                'depth' => $user->depth, 'gold' => $user->gold, 'crystals' => $user->crystals, 'scrolls' => $user->scrolls, 'runes' => $user->runes,
                'energy' => $energy, 'energyMax' => $user->energyMax(), 'premium' => $user->isPremium(),
                'nextEnergyIn' => $energy >= $user->energyMax() ? 0 : config('progression.energy.seconds_per_point') - $rem,
            ] : null,
            // Red dots only where an action is available right now.
            'badges' => $user ? [
                'camp' => app(QuestTracker::class)->claimableCount($user) > 0,
                'heroes' => $user->heroes()->get()->contains(fn ($h) => $h->exp >= $h->expNeeded() && $user->gold >= $h->levelCost()),
                'summon' => ! $user->free_summon_used || $user->scrolls >= 10,
                'descent' => $user->depth > 0 && ($user->dailyAttemptsLeft('arena') > 0 || $user->dailyAttemptsLeft('expedition') > 0),
            ] : null,
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
                'battle' => fn () => $request->session()->get('battle'),
                'summon' => fn () => $request->session()->get('summon'),
                'autofarm' => fn () => $request->session()->get('autofarm'),
                'purchase' => fn () => $request->session()->get('purchase'),
            ],
        ];
    }
}
