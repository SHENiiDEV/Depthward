<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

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
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
                'battle' => fn () => $request->session()->get('battle'),
            ],
        ];
    }
}
