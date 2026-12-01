<?php

namespace App\Models;

use App\Mail\PasswordResetMail;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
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

    public function heroes(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(UserHero::class);
    }

    public function orders(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function items(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Item::class);
    }

    public function isPremium(): bool
    {
        return (bool) $this->premium_until?->isFuture();
    }

    public function energyMax(): int
    {
        $max = config('progression.energy.max');

        return $this->isPremium() ? (int) round($max * config('shop.premium.energy_multiplier')) : $max;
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
        $gold = $minutes >= $cfg['min_minutes'] ? (int) floor($minutes * $this->depth * $cfg['gold_per_depth_per_min']) : 0;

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
            'daily_claimed_at' => 'datetime',
            'offer_dismissed_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /** Verification link is sent inside the queued Welcome mail. */
    public function sendEmailVerificationNotification(): void
    {
        Mail::to($this)->send(new \App\Mail\WelcomeMail($this));
    }

    public function sendPasswordResetNotification($token): void
    {
        Mail::to($this)->send(new PasswordResetMail($this, $token));
    }
}
