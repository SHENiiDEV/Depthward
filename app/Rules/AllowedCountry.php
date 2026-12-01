<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class AllowedCountry implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $code = strtoupper((string) $value);

        if (! array_key_exists($code, config('countries.all'))) {
            $fail('Please select a valid country.');
        } elseif (in_array($code, config('countries.excluded'), true)) {
            $fail('Registration is not available in this country.');
        }
    }
}
