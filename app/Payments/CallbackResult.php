<?php

namespace App\Payments;

final class CallbackResult
{
    public function __construct(public readonly int $orderId, public readonly string $status, public readonly string $gatewayId) {}
}
