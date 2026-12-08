<?php

namespace Tests\Feature;

use App\Mail\ContactMessageMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactPageTest extends TestCase
{
    use RefreshDatabase;

    private array $message = ['name' => 'Ada Lovelace', 'email' => 'ada@example.com', 'topic' => 'payments', 'order' => 'DW-C238-KH8P', 'message' => 'My crystals did not arrive after paying.'];

    public function test_the_contact_page_shows_the_company_and_prefills_a_signed_in_player(): void
    {
        $this->get('/contact?topic=privacy')->assertOk()->assertInertia(fn ($p) => $p->component('Content/Contact')
            ->has('topics', 5)->where('prefill.topic', 'privacy')->where('prefill.email', ''));

        $user = User::factory()->create();
        $this->actingAs($user)->get('/contact')->assertInertia(fn ($p) => $p->where('prefill.email', $user->email));
    }

    public function test_a_message_reaches_the_support_inbox_and_replies_go_to_the_sender(): void
    {
        Mail::fake();
        config(['company.email' => 'info@depth-ward.com']);

        $this->post('/contact', $this->message)->assertRedirect()->assertSessionHas('status');

        Mail::assertQueued(ContactMessageMail::class, fn (ContactMessageMail $mail) => $mail->hasTo('info@depth-ward.com')
            && $mail->hasReplyTo('ada@example.com')
            && $mail->contact['topic_label'] === 'Payments and refunds');
    }

    public function test_invalid_messages_and_bots_send_nothing(): void
    {
        Mail::fake();

        $this->post('/contact', ['topic' => 'nonsense', 'message' => 'short'] + $this->message)->assertSessionHasErrors(['topic', 'message']);
        $this->post('/contact', ['website' => 'http://spam.example'] + $this->message)->assertRedirect();

        Mail::assertNothingQueued();
    }

    public function test_the_privacy_policy_covers_the_gdpr(): void
    {
        $this->get('/privacy')->assertOk()->assertInertia(fn ($p) => $p->where('article.html', fn (string $html) => str_contains($html, 'Regulation (EU) 2016/679')
            && str_contains($html, 'Article 77 GDPR')
            && str_contains($html, '72 hours')
            && ! str_contains($html, '{{')));
    }
}
