<?php

namespace Tests\Feature;

use App\Models\User;
use App\Payments\TestGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** With the test driver on a production site, nothing can be bought and no "paid" callback is accepted. */
class PaymentsInProductionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['payment.driver' => 'test', 'payment.open' => false]);
    }

    public function test_purchases_are_refused_and_the_shop_says_so(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/shop')->assertInertia(fn ($p) => $p->where('paymentsOpen', false));
        $this->actingAs($user)->post('/shop/buy', ['product' => 'crystals_1'])->assertSessionHasErrors('product');
        $this->assertSame(0, $user->orders()->count());
    }

    public function test_the_test_payment_page_and_its_callbacks_are_closed(): void
    {
        $user = User::factory()->create();
        $order = $user->orders()->create(['product' => 'crystals_1', 'amount' => 199, 'currency' => 'EUR', 'status' => 'pending', 'gateway' => 'test', 'gateway_id' => 'test_closed']);

        $crystals = $user->fresh()->crystals;

        $this->actingAs($user)->get("/payments/test/{$order->id}")->assertNotFound();
        $this->postJson('/payments/callback', ['order_id' => $order->id, 'status' => 'paid', 'gateway_id' => 'test_closed', 'signature' => TestGateway::sign($order->id, 'paid', 'test_closed')]);

        $this->assertSame('pending', $order->fresh()->status);
        $this->assertSame($crystals, $user->fresh()->crystals);
    }
}
