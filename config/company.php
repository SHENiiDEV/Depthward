<?php

return [
    'name' => env('COMPANY_NAME', 'Your Company Ltd'),
    'address' => env('COMPANY_ADDRESS', 'Street 1, City, Country, Post code'),
    'reg_number' => env('COMPANY_REG_NUMBER', '00000000'),
    'email' => env('COMPANY_EMAIL', 'support@example.com'),

    // Bump when Terms / Privacy texts change; stored with each consent.
    'documents_version' => env('LEGAL_DOCUMENTS_VERSION', '2026-12-01'),
];
