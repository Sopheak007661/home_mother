<?php

namespace Tests\Feature;

use App\Models\AppearanceSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AppearanceSettingTest extends TestCase
{
    use RefreshDatabase;

    public function test_viewer_can_read_appearance_but_cannot_modify_it(): void
    {
        $viewer = User::factory()->create(['role' => 'viewer', 'is_active' => true]);

        $this->actingAs($viewer)
            ->getJson('/api/settings/appearance')
            ->assertOk()
            ->assertJsonPath('data.background_preset', AppearanceSetting::DEFAULT_PRESET)
            ->assertJsonPath('data.accent_color', AppearanceSetting::DEFAULT_ACCENT)
            ->assertJsonPath('data.theme_mode', AppearanceSetting::DEFAULT_THEME_MODE)
            ->assertJsonPath('data.has_background_image', false);

        $this->actingAs($viewer)
            ->putJson('/api/settings/appearance', [
                'background_preset' => 'ocean',
                'accent_color' => 'blue',
                'theme_mode' => 'dark',
            ])
            ->assertStatus(403);

        $this->actingAs($viewer)
            ->post('/api/settings/appearance/background', [
                'image' => UploadedFile::fake()->image('bg.png', 100, 100),
            ], ['Accept' => 'application/json'])
            ->assertStatus(403);

        $this->actingAs($viewer)
            ->deleteJson('/api/settings/appearance/background')
            ->assertStatus(403);

        $this->actingAs($viewer)
            ->postJson('/api/settings/appearance/reset')
            ->assertStatus(403);
    }

    public function test_admin_can_update_validate_and_reset_appearance(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $this->actingAs($admin)
            ->putJson('/api/settings/appearance', [
                'background_preset' => 'not-allowed',
                'accent_color' => 'neon-pink',
                'theme_mode' => 'ultra',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['background_preset', 'accent_color', 'theme_mode']);

        $this->actingAs($admin)
            ->putJson('/api/settings/appearance', [
                'background_preset' => 'meadow',
                'accent_color' => 'emerald',
                'theme_mode' => 'dark',
            ])
            ->assertSuccessful()
            ->assertJsonPath('data.background_preset', 'meadow')
            ->assertJsonPath('data.accent_color', 'emerald')
            ->assertJsonPath('data.theme_mode', 'dark');

        $this->actingAs($admin)
            ->postJson('/api/settings/appearance/reset')
            ->assertOk()
            ->assertJsonPath('data.background_preset', AppearanceSetting::DEFAULT_PRESET)
            ->assertJsonPath('data.accent_color', AppearanceSetting::DEFAULT_ACCENT)
            ->assertJsonPath('data.theme_mode', AppearanceSetting::DEFAULT_THEME_MODE)
            ->assertJsonPath('data.has_background_image', false);
    }

    public function test_admin_can_upload_stream_and_delete_private_background_photo(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $viewer = User::factory()->create(['role' => 'viewer', 'is_active' => true]);

        // Reject invalid file type
        $this->actingAs($admin)
            ->post('/api/settings/appearance/background', [
                'image' => UploadedFile::fake()->create('fake.svg', 10, 'image/svg+xml'),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        // Reject oversized file (> 2 MB)
        $this->actingAs($admin)
            ->post('/api/settings/appearance/background', [
                'image' => UploadedFile::fake()->image('huge.png', 100, 100)->size(2500),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        $upload = $this->actingAs($admin)
            ->post('/api/settings/appearance/background', [
                'image' => UploadedFile::fake()->image('road.jpg', 320, 240),
            ], ['Accept' => 'application/json']);

        $upload->assertCreated()
            ->assertJsonPath('data.has_background_image', true)
            ->assertJsonMissingPath('data.background_image_path');

        $setting = AppearanceSetting::current();
        $this->assertNotNull($setting->background_image_path);
        $this->assertStringStartsWith('backgrounds/', $setting->background_image_path);
        $this->assertStringEndsWith('.png', $setting->background_image_path);
        Storage::disk('local')->assertExists($setting->background_image_path);

        // Viewer can stream private image with nosniff and private no-store headers
        $this->actingAs($viewer)
            ->get('/api/settings/appearance/background')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Content-Type', 'image/png');

        // Delete removes private file
        $path = $setting->background_image_path;
        $this->actingAs($admin)
            ->deleteJson('/api/settings/appearance/background')
            ->assertOk()
            ->assertJsonPath('data.has_background_image', false);

        Storage::disk('local')->assertMissing($path);
    }

    public function test_unauthenticated_cannot_read_appearance_or_photo(): void
    {
        $this->getJson('/api/settings/appearance')->assertStatus(401);
        $this->getJson('/api/settings/appearance/background')->assertStatus(401);
    }
}
