<?php

namespace App\Http\Controllers\Payments;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Payments\InvalidCallback;
use App\Payments\OrderFulfiller;
use App\Payments\PaymentAccess;
use App\Payments\PaymentGateway;
use App\Payments\TestGateway;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentController extends Controller
{
    /** Gateway notification (server to server, signature checked, idempotent). */
    public function callback(Request $request, PaymentGateway $gateway, OrderFulfiller $fulfiller)
    {
        try {
            $result = $gateway->handleCallback($request);
        } catch (InvalidCallback) {
            abort(400, 'Invalid signature');
        }

        $fulfiller->process($result);

        return $request->boolean('browser')
            ? redirect()->route('shop.back', ['order' => $result->orderId])
            : response()->json(['ok' => true]);
    }

    /** Test gateway payment page. Exists only with PAYMENT_DRIVER=test. */
    public function testPage(Request $request, Order $order)
    {
        abort_unless(config('payment.driver') === 'test' && PaymentAccess::isOpenFor($request->user()), 404);
        abort_unless($order->user_id === $request->user()->id && $order->status === 'pending', 404);

        $payload = fn (string $status) => [
            'order_id' => $order->id, 'status' => $status, 'gateway_id' => $order->gateway_id,
            'signature' => TestGateway::sign($order->id, $status, $order->gateway_id), 'browser' => 1,
        ];

        return Inertia::render('Payments/TestGateway', [
            'order' => ['key' => $order->product, 'number' => $order->number(), 'product' => $order->productName(), 'amount' => $order->amount, 'currency' => $order->currency],
            'paid' => $payload('paid'), 'failed' => $payload('failed'),
        ]);
    }
}
