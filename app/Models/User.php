<?php

namespace App\Models;

use App\Game\Economy;
use App\Mail\PasswordResetMail;
use App\Mail\WelcomeMail;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Mail;

#[Fillable([
    'name', 'surname', 'email', 'phone', 'password', 'date_of_birth', 'street', 'city',
    'country', 'post_code', 'terms_accepted_at', 'terms_version',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    public function heroes(): HasMany
    {
        return $this->hasMany(UserHero::class)->chaperone();
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }

    /** Attempts left today in a daily-limited mode ('arena' or 'expedition'). */
    public function dailyAttemptsLeft(string $mode): int
    {
        $day = $this->{$mode.'_day'};
        $used = $day?->isToday() ? $this->{$mode.'_used'} : 0;

        return max(0, config("modes.$mode.attempts") - $used);
    }

    public function useDailyAttempt(string $mode): void
    {
        $day = $this->{$mode.'_day'};
        $used = $day?->isToday() ? $this->{$mode.'_used'} : 0;
        $this->forceFill([$mode.'_day' => today(), $mode.'_used' => $used + 1])->save();
    }

    public function canRebirth(): bool
    {
        return $this->depth >= config('abyss.min_depth');
    }

    /** Abyss Shards a rebirth from the current depth would grant. */
    public function rebirthShards(): int
    {
        return $this->canRebirth() ? max(1, intdiv($this->depth, 10) - 5) : 0;
    }

    /** Level of a permanent Abyss upgrade. */
    public function abyssLevel(string $key): int
    {
        return (int) ($this->abyss_upgrades[$key] ?? 0);
    }

    /** Effect of a permanent Abyss upgrade (percent as a fraction, or flat points for energy). */
    public function abyssBonus(string $key): float
    {
        return $this->abyssLevel($key) * config("abyss.upgrades.$key.per_level", 0);
    }

    public function isPremium(): bool
    {
        return (bool) $this->premium_until?->isFuture();
    }

    public function energyMax(): int
    {
        $max = config('progression.energy.max');

        $max = $this->isPremium() ? (int) round($max * config('shop.premium.energy_multiplier')) : $max;

        return $max + (int) $this->abyssBonus('energy');
    }

    /** @return array{0:int,1:int} current energy and seconds already elapsed toward the next point */
    public function energyState(): array
    {
        $max = $this->energyMax();
        $per = config('progression.energy.seconds_per_point');
        if ($this->energy >= $max) {
            return [$max, 0];
        }
        $elapsed = max(0, now()->timestamp - ($this->energy_at?->timestamp ?? now()->timestamp));
        $e = min($max, $this->energy + intdiv($elapsed, $per));

        return [$e, $e >= $max ? 0 : $elapsed % $per];
    }

    public function spendEnergy(int $cost): bool
    {
        [$e, $rem] = $this->energyState();
        if ($e < $cost) {
            return false;
        }
        $this->forceFill(['energy' => $e - $cost, 'energy_at' => now()->subSeconds($rem)])->save();

        return true;
    }

    /** Offline income waiting to be claimed. */
    public function pendingIncome(): array
    {
        $cfg = config('progression.offline');
        $minutes = min($cfg['cap_hours'] * 60, intdiv(max(0, now()->timestamp - ($this->income_at?->timestamp ?? now()->timestamp)), 60));
        $gold = $minutes >= $cfg['min_minutes'] ? (int) floor($minutes * Economy::offlineGoldPerMinute($this->depth) * (1 + $this->abyssBonus('gold'))) : 0;

        return ['minutes' => $minutes, 'gold' => $gold];
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'date_of_birth' => 'date',
            'energy_at' => 'datetime',
            'income_at' => 'datetime',
            'premium_until' => 'datetime',
            'abyss_upgrades' => 'array',
            'arena_day' => 'date',
            'expedition_day' => 'date',
            'daily_claimed_at' => 'datetime',
            'offer_dismissed_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /** Verification link is sent inside the queued Welcome mail. */
    public function sendEmailVerificationNotification(): void
    {
        Mail::to($this)->send(new WelcomeMail($this));
    }

    public function sendPasswordResetNotification($token): void
    {
        Mail::to($this)->send(new PasswordResetMail($this, $token));
    }
}
