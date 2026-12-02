<?php

namespace App\Payments;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/** Fake gateway for development: a page with "paid" / "declined" buttons. Only active with PAYMENT_DRIVER=test. */
class TestGateway implements PaymentGateway
{
    public function createPayment(Order $order, array $payer): string
    {
        $order->update(['gateway_id' => 'test_'.Str::uuid()]);

        return route('payments.test', $order);
    }

    public static function secret(): string
    {
        // Falls back to the app key so the test driver works without extra setup.
        return config('payment.callback_secret') ?: hash('sha256', 'test-gateway|'.config('app.key'));
    }

    public static function sign(int $orderId, string $status, string $gatewayId): string
    {
        return hash_hmac('sha256', "$orderId|$status|$gatewayId", self::secret());
    }

    public function handleCallback(Request $request): CallbackResult
    {
        $data = $request->validate([
            'order_id' => ['required', 'integer'], 'status' => ['required', 'in:paid,failed'],
            'gateway_id' => ['required', 'string'], 'signature' => ['required', 'string'],
        ]);

        if (! hash_equals(self::sign($data['order_id'], $data['status'], $data['gateway_id']), $data['signature'])) {
            throw new InvalidCallback('Bad signature');
        }
        if (! PaymentAccess::isOpenFor(Order::find($data['order_id'])?->user)) {
            throw new InvalidCallback('Test payments are closed');
        }

        return new CallbackResult($data['order_id'], $data['status'], $data['gateway_id']);
    }

    public function refund(Order $order): bool
    {
        return $order->status === 'paid';
    }
}
