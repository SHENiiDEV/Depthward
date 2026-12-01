<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\GameController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'home'])->name('home');
Route::get('/terms', fn () => app(PageController::class)->legal('terms'))->name('terms');
Route::get('/privacy', fn () => app(PageController::class)->legal('privacy'))->name('privacy');
Route::get('/refund', fn () => app(PageController::class)->legal('refund'))->name('refund');

Route::middleware('guest')->group(function () {
    Route::get('/register', [RegisterController::class, 'create'])->name('register');
    Route::post('/register', [RegisterController::class, 'store'])->middleware('throttle:10,1');
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:10,1');
    Route::get('/forgot-password', [PasswordResetController::class, 'request'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetController::class, 'email'])->middleware('throttle:5,1')->name('password.email');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'reset'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'update'])->name('password.update');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [LoginController::class, 'destroy'])->name('logout');
    Route::get('/camp', [GameController::class, 'camp'])->name('camp');
    Route::get('/heroes', [GameController::class, 'heroes'])->name('heroes');
    Route::get('/squad', [GameController::class, 'squad'])->name('squad');
    Route::post('/squad', [GameController::class, 'saveSquad']);
    Route::get('/descent', [GameController::class, 'descent'])->name('descent');
    Route::post('/descent/fight', [GameController::class, 'fight'])->middleware('throttle:60,1');
    Route::get('/email/verify/{id}/{hash}', [VerifyEmailController::class, 'verify'])
        ->middleware('signed')->name('verification.verify');
    Route::post('/email/resend', [VerifyEmailController::class, 'resend'])
        ->middleware('throttle:3,1')->name('verification.send');
});
