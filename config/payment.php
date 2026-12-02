<?php

return [
    'driver' => env('PAYMENT_DRIVER', 'test'),
    'currency' => env('PAYMENT_CURRENCY', 'EUR'),
    'callback_secret' => env('PAYMENT_CALLBACK_SECRET'),

    // The test driver hands out signed "paid" callbacks, so it never takes purchases in production
    // unless explicitly allowed (e.g. for a private staging site).
    'open' => env('PAYMENT_DRIVER', 'test') !== 'test'
        || env('APP_ENV', 'production') !== 'production'
        || (bool) env('PAYMENT_ALLOW_TEST', false),

    // Accounts that may buy through the test gateway even where it is closed (comma-separated emails).
    'testers' => array_values(array_filter(array_map(
        fn (string $email) => strtolower(trim($email)),
        explode(',', (string) env('PAYMENT_TESTERS', '')),
    ))),
];
