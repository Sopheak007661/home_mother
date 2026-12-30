<?php

namespace Tests\Feature;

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
}
