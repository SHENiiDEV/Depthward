<?php

namespace App\Payments;

use App\Models\User;

/**
 * Decides who may pay. Real drivers (and the test driver outside production) are open to everyone;
 * on a production site the test driver is open only to the accounts listed in PAYMENT_TESTERS.
 */
class PaymentAccess
{
    public static function isOpenFor(?User $user): bool
    {
        return config('payment.open') || self::isTester($user);
    }

    /** A tester buys through the test gateway on a site where it is otherwise closed. */
    public static function isTester(?User $user): bool
    {
        return $user !== null
            && config('payment.driver') === 'test'
            && in_array(strtolower($user->email), config('payment.testers'), true);
    }
}
