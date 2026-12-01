<?php

namespace App\Payments;

use App\Models\Order;
use Illuminate\Http\Request;

interface PaymentGateway
{
    /**
     * Register the payment with the gateway and return the URL the player should be sent to.
     * $payer carries name, surname, email, phone and address from the profile.
     */
    public function createPayment(Order $order, array $payer): string;

    /** Verify the signature of a gateway notification; throw InvalidCallback when it is not genuine. */
    public function handleCallback(Request $request): CallbackResult;

    public function refund(Order $order): bool;
}
