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
        config(['payment.driver' => 'test', 'payment.open' => false, 'payment.testers' => ['tester@depth-ward.com']]);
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

    public function test_a_listed_tester_can_buy_and_receive_the_goods_through_the_test_gateway(): void
    {
        $tester = User::factory()->create(['email' => 'Tester@depth-ward.com']);
        $crystals = $tester->fresh()->crystals;

        $this->actingAs($tester)->get('/shop')->assertInertia(fn ($p) => $p->where('paymentsOpen', true)->where('testMode', true));
        $this->actingAs($tester)->post('/shop/buy', ['product' => 'crystals_1'])->assertRedirect();
        $order = $tester->orders()->firstOrFail();
        $this->actingAs($tester)->get("/payments/test/{$order->id}")->assertOk();

        $this->actingAs($tester)->post('/payments/callback', [
            'order_id' => $order->id, 'status' => 'paid', 'gateway_id' => $order->gateway_id,
            'signature' => TestGateway::sign($order->id, 'paid', $order->gateway_id), 'browser' => 1,
        ])->assertRedirect(route('shop.back', ['order' => $order->id]));

        $this->assertSame('paid', $order->fresh()->status);
        $this->assertSame($crystals + 120, $tester->fresh()->crystals);
        $this->actingAs($tester)->get(route('shop.back', ['order' => $order->id]))
            ->assertSessionHas('purchase', fn ($p) => $p['key'] === 'crystals_1' && $p['contents'] === ['120 crystals']);
    }
}
