<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class RegisterController extends Controller
{
    public function create()
    {
        $excluded = config('countries.excluded');

        return Inertia::render('Auth/Register', [
            'countries' => collect(config('countries.all'))
                ->reject(fn ($name, $code) => in_array($code, $excluded, true))
                ->map(fn ($name, $code) => ['code' => $code, 'name' => $name])
                ->sortBy('name')->values(),
        ]);
    }

    public function store(RegisterRequest $request)
    {
        $data = $request->validated();
        unset($data['terms']);

        $user = User::create($data + [
            'terms_accepted_at' => now(),
            'terms_version' => config('company.documents_version'),
        ]);
        $user->forceFill(['energy_at' => now(), 'income_at' => now()])->save();

        foreach (config('heroes.starter') as $slot => $key) {
            $user->heroes()->create(['hero_key' => $key, 'slot' => $slot]);
        }

        // Queued Welcome mail with the verification link.
        event(new Registered($user));

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('camp');
    }
}
