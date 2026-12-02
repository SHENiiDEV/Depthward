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
];
