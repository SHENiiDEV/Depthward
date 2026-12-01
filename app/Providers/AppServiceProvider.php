<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(\App\Payments\PaymentGateway::class, fn () => match (config('payment.driver')) {
            'test' => new \App\Payments\TestGateway,
            default => throw new \RuntimeException('Unknown PAYMENT_DRIVER: '.config('payment.driver')),
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
