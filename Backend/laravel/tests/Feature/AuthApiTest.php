<?php

namespace Tests\Feature;

use App\Http\Middleware\PreventRequestForgery;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    private function spaHeaders(): array
    {
        return [
            'Origin' => 'http://localhost:5173',
            'Referer' => 'http://localhost:5173/',
            'Accept' => 'application/json',
        ];
    }

    public function test_user_can_login_view_profile_and_logout(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@example.com',
            'password' => 'StrongPass123!',
            'role' => 'admin',
            'is_active' => true,
        ]);

        $login = $this->withHeaders($this->spaHeaders())
            ->postJson('/api/auth/login', [
                'email' => 'admin@example.com',
                'password' => 'StrongPass123!',
            ]);

        $login->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', 'admin@example.com')
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonMissingPath('data.password')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY');

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/auth/logout')
            ->assertOk();

        $this->assertGuest('web');
    }

    public function test_wrong_email_and_wrong_password_return_same_generic_error(): void
    {
        User::factory()->create([
            'email' => 'admin@example.com',
            'password' => 'StrongPass123!',
            'role' => 'admin',
            'is_active' => true,
        ]);

        $wrongEmail = $this->withHeaders($this->spaHeaders())
            ->postJson('/api/auth/login', [
                'email' => 'nobody@example.com',
                'password' => 'WrongPass123!',
            ]);

        $wrongPassword = $this->withHeaders($this->spaHeaders())
            ->postJson('/api/auth/login', [
                'email' => 'admin@example.com',
                'password' => 'WrongPass123!',
            ]);

        $wrongEmail->assertStatus(422)->assertJsonPath('message', 'Invalid email or password.');
        $wrongPassword->assertStatus(422)->assertJsonPath('message', 'Invalid email or password.');
    }

    public function test_disabled_user_cannot_login(): void
    {
        User::factory()->create([
            'email' => 'viewer@example.com',
            'password' => 'StrongPass123!',
            'role' => 'viewer',
            'is_active' => false,
        ]);

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/auth/login', [
                'email' => 'viewer@example.com',
                'password' => 'StrongPass123!',
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Invalid email or password.');
    }

    public function test_login_is_rate_limited_to_five_attempts_per_minute(): void
    {
        User::factory()->create([
            'email' => 'admin@example.com',
            'password' => 'StrongPass123!',
            'role' => 'admin',
            'is_active' => true,
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->withHeaders($this->spaHeaders())
                ->postJson('/api/auth/login', [
                    'email' => 'admin@example.com',
                    'password' => 'WrongPass123!',
                ])
                ->assertStatus(422);
        }

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/auth/login', [
                'email' => 'admin@example.com',
                'password' => 'WrongPass123!',
            ])
            ->assertStatus(429);
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/auth/me')->assertStatus(401);
    }

    public function test_csrf_cookie_uses_app_specific_name_and_sanctum_uses_custom_middleware(): void
    {
        $this->assertSame(
            PreventRequestForgery::class,
            config('sanctum.middleware.validate_csrf_token'),
        );
        $this->assertSame(
            PreventRequestForgery::class,
            config('sanctum.middleware.prevent_request_forgery'),
        );

        $response = $this->withHeaders($this->spaHeaders())
            ->get('/sanctum/csrf-cookie');

        $response->assertNoContent()
            ->assertCookie(PreventRequestForgery::COOKIE_NAME)
            ->assertCookieMissing('XSRF-TOKEN');

        $csrfCookie = collect($response->headers->getCookies())
            ->first(fn ($cookie) => $cookie->getName() === PreventRequestForgery::COOKIE_NAME);

        $this->assertNotNull($csrfCookie);
        $this->assertFalse($csrfCookie->isHttpOnly());
    }

    public function test_csrf_cookie_value_works_in_x_xsrf_token_header_and_rejects_mismatch(): void
    {
        $this->app->bind(PreventRequestForgery::class, fn ($app) => new class($app, $app->make('encrypter')) extends PreventRequestForgery
        {
            protected function runningUnitTests()
            {
                return false;
            }
        });

        $response = $this->withHeaders($this->spaHeaders())
            ->get('/sanctum/csrf-cookie');

        $response->assertNoContent();

        $cookies = collect($response->headers->getCookies());
        $csrfCookie = $cookies->first(fn ($cookie) => $cookie->getName() === PreventRequestForgery::COOKIE_NAME);
        $sessionCookieName = config('session.cookie');
        $sessionCookie = $cookies->first(fn ($cookie) => $cookie->getName() === $sessionCookieName);

        $this->assertNotNull($csrfCookie);
        $this->assertNotNull($sessionCookie);

        $this->withUnencryptedCookies([
            $sessionCookieName => $sessionCookie->getValue(),
        ])->withHeaders([
            ...$this->spaHeaders(),
            'X-XSRF-TOKEN' => $csrfCookie->getValue(),
        ])->postJson('/api/auth/login', [
            'email' => 'wrong@example.com',
            'password' => 'WrongPass123!',
        ])->assertStatus(422);

        $this->withUnencryptedCookies([
            $sessionCookieName => $sessionCookie->getValue(),
        ])->withHeaders([
            ...$this->spaHeaders(),
            'X-XSRF-TOKEN' => 'invalid-token-from-another-app',
        ])->postJson('/api/auth/login', [
            'email' => 'wrong@example.com',
            'password' => 'WrongPass123!',
        ])->assertStatus(419);
    }
}
