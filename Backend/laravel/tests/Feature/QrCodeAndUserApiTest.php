<?php

namespace Tests\Feature;

use App\Models\QrCode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class QrCodeAndUserApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_upload_reencoded_private_qr_and_authenticated_user_can_view(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/qr-codes', [
            'name' => 'សុខ ដារ៉ា',
            'truck_plate' => '3A-1234',
            'image' => UploadedFile::fake()->image('original-name.png', 200, 200),
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.truck_plate', '3A-1234');

        $qr = QrCode::query()->firstOrFail();
        $this->assertStringStartsWith('qr-codes/', $qr->image_path);
        $this->assertStringNotContainsString('original-name', $qr->image_path);
        Storage::disk('local')->assertExists($qr->image_path);
        Storage::disk('public')->assertDirectoryEmpty('qr-codes');

        $this->get("/api/qr-codes/{$qr->id}/image")
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Content-Type', 'image/png');

        $this->deleteJson("/api/qr-codes/{$qr->id}")->assertOk();
        Storage::disk('local')->assertMissing($qr->image_path);
    }

    public function test_qr_upload_rejects_invalid_file_type_and_oversize(): void
    {
        Storage::fake('local');

        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($admin);

        $this->postJson('/api/qr-codes', [
            'name' => 'Bad File',
            'truck_plate' => '3A-1234',
            'image' => UploadedFile::fake()->create('script.php', 10, 'application/x-php'),
        ])->assertStatus(422)->assertJsonValidationErrors(['image']);

        $this->postJson('/api/qr-codes', [
            'name' => 'Too Big',
            'truck_plate' => '3A-1234',
            'image' => UploadedFile::fake()->image('big.png')->size(2500),
        ])->assertStatus(422)->assertJsonValidationErrors(['image']);
    }

    public function test_admin_manages_viewer_accounts_and_cannot_spoof_role_or_disable_self(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($admin);

        $this->postJson('/api/users', [
            'name' => 'Spoof Admin',
            'email' => 'spoof@example.com',
            'password' => 'StrongPass123!',
            'role' => 'admin',
        ])->assertStatus(422)->assertJsonValidationErrors(['role']);

        $viewer = $this->postJson('/api/users', [
            'name' => 'Viewer One',
            'email' => 'viewer1@example.com',
            'password' => 'StrongPass123!',
        ])
            ->assertStatus(201)
            ->assertJsonPath('data.role', 'viewer')
            ->assertJsonPath('data.is_active', true)
            ->json('data');

        $this->patchJson("/api/users/{$admin->id}/status", ['is_active' => false])
            ->assertStatus(403);

        $this->patchJson("/api/users/{$viewer['id']}/status", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->putJson("/api/users/{$viewer['id']}/password", [
            'password' => 'NewStrongPass456!',
            'password_confirmation' => 'NewStrongPass456!',
        ])->assertOk();
    }
}
