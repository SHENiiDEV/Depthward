<?php

namespace Tests\Feature;

use App\Mail\PaymentReceiptMail;
use App\Models\Order;
use App\Models\User;
use App\Payments\CustomOrder;
use App\Payments\PaymentGateway;
use App\Payments\TestGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ShopTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['payment.driver' => 'test']);
        $this->withoutMiddleware(ThrottleRequests::class);
    }

    private function player(array $attrs = []): User
    {
        $u = User::factory()->create($attrs);
        $u->forceFill(['energy_at' => now(), 'income_at' => now()])->save();
        foreach (config('heroes.starter') as $slot => $key) {
            $u->heroes()->create(['hero_key' => $key, 'slot' => $slot]);
        }

        return $u->fresh();
    }

    private function pendingOrder(User $u, string $product): Order
    {
        $o = $u->orders()->create(['product' => $product, 'amount' => config("shop.products.$product.price"), 'currency' => 'EUR', 'status' => 'pending', 'gateway' => 'test', 'gateway_id' => 'test_x'.uniqid()]);

        return $o;
    }

    private function notify(Order $o, string $status = 'paid', ?string $sig = null)
    {
        return $this->postJson('/payments/callback', [
            'order_id' => $o->id, 'status' => $status, 'gateway_id' => $o->gateway_id,
            'signature' => $sig ?? TestGateway::sign($o->id, $status, $o->gateway_id),
        ]);
    }

    public function test_buy_creates_pending_order_with_price_and_redirects_to_gateway(): void
    {
        $u = $this->player();
        $res = $this->actingAs($u)->post('/shop/buy', ['product' => 'crystals_2']);
        $order = $u->orders()->first();
        $res->assertRedirect(route('payments.test', $order));
        $this->assertSame('pending', $order->status);
        $this->assertSame(499, $order->amount);
        $this->assertSame('EUR', $order->currency);
        $this->assertSame('test', $order->gateway);
        $this->assertNotNull($order->gateway_id);
        $this->assertSame(0, $u->fresh()->crystals - 300);
    }

    public function test_unverified_email_cannot_buy_and_unknown_product_404(): void
    {
        $u = $this->player(['email_verified_at' => null]);
        $this->actingAs($u)->post('/shop/buy', ['product' => 'crystals_1'])->assertSessionHasErrors('product');
        $this->assertSame(0, Order::count());
        $this->actingAs($this->player())->post('/shop/buy', ['product' => 'nope'])->assertNotFound();
    }

    public function test_paid_callback_credits_once_even_when_delivered_twice(): void
    {
        Mail::fake();
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_2');

        $this->notify($o)->assertOk();
        $this->notify($o)->assertOk();

        $this->assertSame(620, $u->fresh()->crystals); // 300 + 320, not 940
        $this->assertSame('paid', $o->fresh()->status);
        $this->assertNotNull($o->fresh()->paid_at);
        Mail::assertQueued(PaymentReceiptMail::class, 1);
    }

    public function test_bad_signature_is_rejected_and_credits_nothing(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_2');
        $this->notify($o, 'paid', 'forged')->assertStatus(400);
        $this->assertSame('pending', $o->fresh()->status);
        $this->assertSame(300, $u->fresh()->crystals);
    }

    public function test_declined_payment_credits_nothing_and_cannot_be_paid_later(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_2');
        $this->notify($o, 'failed')->assertOk();
        $this->notify($o, 'paid')->assertOk();
        $this->assertSame('failed', $o->fresh()->status);
        $this->assertSame(300, $u->fresh()->crystals);
    }

    public function test_callback_with_wrong_gateway_id_is_ignored(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_2');
        $this->postJson('/payments/callback', ['order_id' => $o->id, 'status' => 'paid', 'gateway_id' => 'other',
            'signature' => TestGateway::sign($o->id, 'paid', 'other')])->assertOk();
        $this->assertSame('pending', $o->fresh()->status);
    }

    public function test_starter_pack_grants_content_and_is_once_per_account(): void
    {
        Mail::fake();
        $u = $this->player();
        $heroesBefore = $u->heroes()->count();
        $this->notify($this->pendingOrder($u, 'starter'));
        $u->refresh();
        $this->assertSame(800, $u->crystals);
        $this->assertSame(20, $u->scrolls);
        $this->assertSame($heroesBefore + 1, $u->heroes()->count());
        $this->assertSame('epic', config('heroes.heroes.'.$u->heroes()->latest('id')->first()->hero_key)[3]);

        $this->actingAs($u)->post('/shop/buy', ['product' => 'starter'])->assertSessionHasErrors('product');
    }

    public function test_premium_extends_time_raises_energy_cap_and_gives_daily_crystals(): void
    {
        Mail::fake();
        $u = $this->player();
        $this->assertFalse($u->isPremium());
        $this->notify($this->pendingOrder($u, 'premium_30'));
        $u->refresh();
        $this->assertTrue($u->isPremium());
        $this->assertSame(180, $u->energyMax());

        $this->actingAs($u)->post('/shop/daily')->assertSessionHasNoErrors();
        $this->assertSame(350, $u->fresh()->crystals);
        $this->actingAs($u)->post('/shop/daily')->assertSessionHasErrors('daily');

        $until = $u->premium_until->copy();
        $this->notify($this->pendingOrder($u, 'premium_30'));
        $this->assertTrue($u->fresh()->premium_until->gt($until->addDays(29)));
    }

    public function test_autofarm_is_premium_only_and_bounded(): void
    {
        $u = $this->player(['depth' => 2]);
        $this->actingAs($u)->post('/descent/autofarm')->assertSessionHasErrors('floor');
        $u->forceFill(['premium_until' => now()->addDay()])->save();
        $this->actingAs($u)->post('/descent/autofarm')->assertSessionHas('autofarm', fn ($s) => $s['fights'] >= 1 && $s['fights'] <= 10);
    }

    public function test_defeat_streak_triggers_one_dismissable_offer_per_day(): void
    {
        $u = $this->player(['defeats_streak' => 3]);
        $this->actingAs($u)->get('/descent')->assertInertia(fn ($p) => $p->where('offer.product', 'breakthrough_s'));
        $this->actingAs($u)->post('/offer/dismiss');
        $this->actingAs($u)->get('/descent')->assertInertia(fn ($p) => $p->where('offer', null));
        $this->travel(25)->hours();
        $this->actingAs($u->fresh())->get('/descent')->assertInertia(fn ($p) => $p->where('offer.product', 'breakthrough_s'));
    }

    public function test_winning_resets_the_defeat_streak(): void
    {
        $u = $this->player(['defeats_streak' => 2]);
        $this->actingAs($u)->post('/descent/fight', ['floor' => 1]);
        $this->assertSame(0, $u->fresh()->defeats_streak);
    }

    public function test_test_gateway_page_only_for_owner_and_only_in_test_mode(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_1');
        $this->actingAs($u)->get("/payments/test/{$o->id}")->assertOk();
        $this->actingAs($this->player())->get("/payments/test/{$o->id}")->assertNotFound();
        config(['payment.driver' => 'stripe']);
        $this->actingAs($u)->get("/payments/test/{$o->id}")->assertNotFound();
    }

    public function test_profile_edit_and_history(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_1');
        $this->actingAs($u)->get('/profile')->assertInertia(fn ($p) => $p->has('orders', 1)->where('orders.0.number', $o->number)->where('orders.0.invoiceUrl', null));
        $payload = ['name' => 'Grace', 'surname' => 'Hopper', 'phone' => '+1 202 555 0100', 'street' => '5 Navy St', 'city' => 'Arlington', 'country' => 'US', 'post_code' => '22202'];
        $this->actingAs($u)->post('/profile', $payload)->assertSessionHasNoErrors();
        $this->assertSame('+12025550100', $u->fresh()->phone);
        $this->actingAs($u)->post('/profile', ['country' => 'RU'] + $payload)->assertSessionHasErrors('country');
    }

    public function test_shop_pages_render_and_the_season_pass_is_for_sale(): void
    {
        $u = $this->player();
        $this->actingAs($u)->get('/shop')->assertOk()->assertInertia(fn ($p) => $p->has('products', 11)->has('comingSoon', 0)->has('custom.items', 4)->where('custom.minTotal', 100));
        $this->assertCount(6, collect(config('shop.products'))->where('group', 'crystals'));
    }

    public function test_refund_through_the_gateway_interface(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_1');
        $gw = app(PaymentGateway::class);
        $this->assertFalse($gw->refund($o));
        $o->update(['status' => 'paid']);
        $this->assertTrue($gw->refund($o));
    }

    public function test_order_numbers_are_random_and_invoices_are_numbered_in_sequence(): void
    {
        Mail::fake();
        $u = $this->player();
        $first = $this->pendingOrder($u, 'crystals_1');
        $second = $this->pendingOrder($u, 'crystals_2');

        $this->assertMatchesRegularExpression('/^DW-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/', $first->number);
        $this->assertNotSame($first->number, $second->number);

        $this->notify($second);
        $this->notify($first);
        $year = now()->year;
        $this->assertSame("INV-{$year}-000001", $second->fresh()->invoice_number);
        $this->assertSame("INV-{$year}-000002", $first->fresh()->invoice_number);
        $this->assertSame($u->email, $first->fresh()->billing['email']);
    }

    public function test_declined_orders_get_no_invoice(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_1');
        $this->notify($o, 'failed');

        $this->assertNull($o->fresh()->invoice_number);
        $this->actingAs($u)->get(route('profile.invoice', $o))->assertNotFound();
    }

    public function test_receipt_email_carries_the_pdf_invoice(): void
    {
        Mail::fake();
        $u = $this->player();
        $o = $this->pendingOrder($u, 'starter');
        $this->notify($o);

        Mail::assertQueued(PaymentReceiptMail::class, function (PaymentReceiptMail $mail) use ($o) {
            [$invoice] = $mail->attachments();
            $pdf = $invoice->attachWith(fn () => null, fn ($data) => $data());

            return $invoice->as === "Depthward-{$o->fresh()->invoice_number}.pdf"
                && $invoice->mime === 'application/pdf'
                && str_starts_with($pdf, '%PDF');
        });
    }

    public function test_invoice_downloads_from_the_profile_only_for_its_owner(): void
    {
        $u = $this->player();
        $o = $this->pendingOrder($u, 'crystals_3');
        $this->notify($o);
        $o->refresh();

        $this->actingAs($u)->get('/profile')->assertInertia(fn ($p) => $p->where('orders.0.invoiceUrl', route('profile.invoice', $o)));
        $res = $this->actingAs($u)->get(route('profile.invoice', $o))->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $this->assertStringStartsWith('%PDF', $res->getContent());
        $this->assertStringContainsString($o->invoice_number.'.pdf', $res->headers->get('Content-Disposition'));

        $this->actingAs($this->player())->get(route('profile.invoice', $o))->assertNotFound();
    }

    public function test_a_custom_order_is_priced_per_item_and_delivers_exactly_what_was_chosen(): void
    {
        Mail::fake();
        $u = $this->player(['depth' => 40]);
        $before = $u->only('crystals', 'gold', 'scrolls', 'runes');
        $goldPerFight = CustomOrder::goldPerFight($u);

        $this->actingAs($u)->post('/shop/buy', ['product' => 'custom', 'items' => ['crystals' => 25, 'gold' => 2, 'scrolls' => 3]])->assertRedirect();
        $order = $u->orders()->firstOrFail();
        $this->assertSame(25 * 17 + 2 * 30 + 3 * 50, $order->amount);
        $this->assertSame('Custom order', $order->productName());

        $this->notify($order);
        $u->refresh();
        $this->assertSame($before['crystals'] + 250, $u->crystals);
        $this->assertSame($before['gold'] + 20 * $goldPerFight, $u->gold);
        $this->assertSame($before['scrolls'] + 3, $u->scrolls);
        $this->assertSame($before['runes'], $u->runes);
    }

    public function test_a_custom_order_needs_an_item_a_minimum_total_and_stays_within_limits(): void
    {
        $u = $this->player();
        $this->actingAs($u)->post('/shop/buy', ['product' => 'custom', 'items' => []])->assertSessionHasErrors('product');
        $this->actingAs($u)->post('/shop/buy', ['product' => 'custom', 'items' => ['runes' => 1]])->assertSessionHasErrors('product');
        $this->actingAs($u)->post('/shop/buy', ['product' => 'custom', 'items' => ['crystals' => 1001]])->assertSessionHasErrors('items.crystals');
        $this->actingAs($u)->post('/shop/buy', ['product' => 'custom', 'items' => ['scrolls' => -2]])->assertSessionHasErrors('items.scrolls');
        $this->assertSame(0, $u->orders()->count());
    }

    public function test_every_bundle_is_cheaper_than_its_contents_bought_one_by_one(): void
    {
        $items = config('shop.custom.items');
        foreach (config('shop.products') as $key => $product) {
            $g = $product['grants'];
            $single = 0;
            foreach (['crystals', 'scrolls', 'runes'] as $item) {
                $single += ($g[$item] ?? 0) / $items[$item]['step'] * $items[$item]['cents_per_step'];
            }
            $single += ($g['gold_fights'] ?? 0) / $items['gold']['step'] * $items['gold']['cents_per_step'];
            if ($single > 0 && empty($g['epic_hero']) && empty($g['premium_days']) && empty($g['season_pass'])) {
                $this->assertLessThanOrEqual($single, $product['price'], "$key costs more than its contents one by one");
            }
            if (! empty($g['epic_hero'])) {
                $this->assertLessThan($single, $product['price'], "$key costs more than its contents one by one");
            }
        }
    }
}
