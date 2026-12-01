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

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'date_of_birth' => 'date',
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
