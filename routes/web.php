<?php

use App\Http\Controllers\AbyssController;
use App\Http\Controllers\ArenaController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ExpeditionController;
use App\Http\Controllers\GameController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\Payments\PaymentController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProgressController;
use App\Http\Controllers\QuestController;
use App\Http\Controllers\SeasonController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\SummonController;
use App\Http\Controllers\TowerController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'home'])->name('home');
Route::get('/terms', [PageController::class, 'legal'])->defaults('page', 'terms')->name('terms');
Route::get('/privacy', [PageController::class, 'legal'])->defaults('page', 'privacy')->name('privacy');
Route::get('/refund', [PageController::class, 'legal'])->defaults('page', 'refund')->name('refund');
Route::get('/cookies', [PageController::class, 'legal'])->defaults('page', 'cookies')->name('cookies');
Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'send'])->middleware('throttle:5,10')->name('contact.send');
Route::get('/faq', [PageController::class, 'faq'])->name('faq');
Route::get('/guides', [PageController::class, 'guides'])->name('guides');
Route::get('/guides/{slug}', [PageController::class, 'guide'])->where('slug', '[a-z0-9-]+')->name('guides.show');

Route::post('/payments/callback', [PaymentController::class, 'callback'])->middleware('throttle:60,1')->name('payments.callback');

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
    Route::post('/heroes/{hero}/level', [ProgressController::class, 'levelUp']);
    Route::post('/heroes/{hero}/skill', [ProgressController::class, 'skillUp']);
    Route::post('/items/{item}/equip', [ProgressController::class, 'equip']);
    Route::post('/items/{item}/unequip', [ProgressController::class, 'unequip']);
    Route::post('/offline/claim', [ProgressController::class, 'claimOffline']);
    Route::get('/summon', [SummonController::class, 'show'])->name('summon');
    Route::post('/summon', [SummonController::class, 'pull'])->middleware('throttle:30,1');
    Route::post('/summon/scrolls', [SummonController::class, 'buyScrolls']);
    Route::get('/shop', [ShopController::class, 'index'])->name('shop');
    Route::post('/shop/buy', [ShopController::class, 'buy'])->middleware('throttle:10,1');
    Route::get('/shop/return', [ShopController::class, 'back'])->name('shop.back');
    Route::post('/shop/daily', [ShopController::class, 'claimDaily']);
    Route::post('/offer/dismiss', [ShopController::class, 'dismissOffer']);
    Route::get('/payments/test/{order}', [PaymentController::class, 'testPage'])->name('payments.test');
    Route::get('/profile', [ProfileController::class, 'show'])->name('profile');
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::get('/profile/orders/{order}/invoice', [ProfileController::class, 'invoice'])->name('profile.invoice');
    Route::get('/tower', [TowerController::class, 'index'])->name('tower');
    Route::post('/tower/fight', [TowerController::class, 'fight'])->middleware('throttle:60,1');
    Route::get('/arena', [ArenaController::class, 'index'])->name('arena');
    Route::post('/arena/fight', [ArenaController::class, 'fight'])->middleware('throttle:30,1');
    Route::post('/arena/exchange', [ArenaController::class, 'exchange']);
    Route::get('/expeditions', [ExpeditionController::class, 'index'])->name('expeditions');
    Route::post('/expeditions/fight', [ExpeditionController::class, 'fight'])->middleware('throttle:30,1');
    Route::post('/quests/{quest}/claim', [QuestController::class, 'claim']);
    Route::get('/abyss', [AbyssController::class, 'index'])->name('abyss');
    Route::post('/abyss/rebirth', [AbyssController::class, 'rebirth'])->middleware('throttle:5,1');
    Route::post('/abyss/upgrade', [AbyssController::class, 'upgrade']);
    Route::get('/season', [SeasonController::class, 'index'])->name('season');
    Route::post('/season/{track}/{level}/claim', [SeasonController::class, 'claim'])->whereNumber('level');
    Route::get('/descent', [GameController::class, 'descent'])->name('descent');
    Route::post('/descent/autofarm', [GameController::class, 'autofarm'])->middleware('throttle:20,1');
    Route::post('/descent/fight', [GameController::class, 'fight'])->middleware('throttle:60,1');
    Route::get('/email/verify/{id}/{hash}', [VerifyEmailController::class, 'verify'])
        ->middleware('signed')->name('verification.verify');
    Route::post('/email/resend', [VerifyEmailController::class, 'resend'])
        ->middleware('throttle:3,1')->name('verification.send');
});
