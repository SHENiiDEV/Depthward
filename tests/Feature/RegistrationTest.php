<?php

namespace Tests\Feature;

use App\Mail\WelcomeMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ThrottleRequests::class);
    }

    private function payload(array $over = []): array
    {
        return array_merge([
            'email' => 'player@example.com',
            'password' => 'abyss1234',
            'name' => 'Ada',
            'surname' => 'Lovelace',
            'phone' => '+44 20 7946 0958',
            'date_of_birth' => '1990-05-01',
            'street' => '1 Rift Road, apt 2',
            'city' => 'London',
            'country' => 'GB',
            'post_code' => 'N1 9GU',
            'terms' => true,
        ], $over);
    }

    public function test_user_can_register_and_welcome_mail_is_queued(): void
    {
        Mail::fake();

        $this->post('/register', $this->payload())->assertRedirect('/camp');

        $user = User::firstWhere('email', 'player@example.com');
        $this->assertAuthenticatedAs($user);
        $this->assertSame('+442079460958', $user->phone);
        $this->assertSame('GB', $user->country);
        $this->assertNotNull($user->terms_accepted_at);
        $this->assertSame(config('company.documents_version'), $user->terms_version);
        Mail::assertQueued(WelcomeMail::class);
    }

    public function test_every_excluded_country_is_rejected_on_server(): void
    {
        $this->assertCount(19, config('countries.excluded'));

        foreach (config('countries.excluded') as $code) {
            $this->post('/register', $this->payload(['country' => $code]))
                ->assertSessionHasErrors('country');
        }
        $this->assertDatabaseCount('users', 0);
    }

    public function test_under_18_is_rejected(): void
    {
        $this->post('/register', $this->payload(['date_of_birth' => now()->subYears(17)->toDateString()]))
            ->assertSessionHasErrors('date_of_birth');
    }

    public function test_terms_are_required(): void
    {
        $this->post('/register', $this->payload(['terms' => false]))->assertSessionHasErrors('terms');
    }

    public function test_weak_password_and_bad_phone_are_rejected(): void
    {
        $this->post('/register', $this->payload(['password' => 'onlyletters', 'phone' => '12345']))
            ->assertSessionHasErrors(['password', 'phone']);
    }

    public function test_email_must_be_unique(): void
    {
        $this->post('/register', $this->payload());
        auth()->logout();
        $this->post('/register', $this->payload())->assertSessionHasErrors('email');
    }

    public function test_form_page_hides_excluded_countries_and_legal_pages_render(): void
    {
        $this->get('/register')->assertOk()->assertInertia(
            fn ($page) => $page->component('Auth/Register')
                ->where('countries', fn ($c) => collect($c)->pluck('code')->intersect(config('countries.excluded'))->isEmpty())
        );

        foreach (['terms', 'privacy', 'refund'] as $path) {
            $this->get("/$path")->assertOk();
        }
    }

    public function test_login_page_tells_returning_players_how_long_offline_gold_builds_up(): void
    {
        $this->get('/login')->assertOk()->assertInertia(fn ($p) => $p->component('Auth/Login')
            ->where('offlineHours', config('progression.offline.cap_hours')));
    }

    public function test_login_and_logout(): void
    {
        $user = User::factory()->create(['password' => 'abyss1234']);
        $this->post('/login', ['email' => $user->email, 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->post('/login', ['email' => $user->email, 'password' => 'abyss1234'])->assertRedirect('/camp');
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
    }
}
