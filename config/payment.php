<?php

return [
    'driver' => env('PAYMENT_DRIVER', 'test'),
    'currency' => env('PAYMENT_CURRENCY', 'EUR'),
    'callback_secret' => env('PAYMENT_CALLBACK_SECRET'),
];
