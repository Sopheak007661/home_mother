<?php

namespace Tests\Feature;

use App\Models\AppearanceSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AppLogoTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_and_viewer_cannot_manage_app_logo(): void
    {
        $this->post('/api/settings/appearance/logo', [
            'logo' => UploadedFile::fake()->image('logo.png', 256, 256),
        ], ['Accept' => 'application/json'])->assertStatus(401);

        $this->deleteJson('/api/settings/appearance/logo')->assertStatus(401);

        $viewer = User::factory()->create(['role' => 'viewer', 'is_active' => true]);

        $this->actingAs($viewer)
            ->post('/api/settings/appearance/logo', [
                'logo' => UploadedFile::fake()->image('logo.png', 256, 256),
            ], ['Accept' => 'application/json'])
            ->assertStatus(403);

        $this->actingAs($viewer)
            ->deleteJson('/api/settings/appearance/logo')
            ->assertStatus(403);
    }

    public function test_admin_can_upload_serve_manifest_and_delete_app_logo(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        // Public branding defaults when no custom logo exists
        $this->getJson('/api/branding')
            ->assertOk()
            ->assertJsonPath('data.has_app_logo', false);

        $this->get('/api/branding/logo/512')->assertStatus(404);

        // Reject SVG uploads
        $this->actingAs($admin)
            ->post('/api/settings/appearance/logo', [
                'logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        // Reject oversized files (> 2 MB)
        $this->actingAs($admin)
            ->post('/api/settings/appearance/logo', [
                'logo' => UploadedFile::fake()->image('huge.png', 256, 256)->size(2500),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        // Valid upload generates all multi-size PNG icons
        $upload = $this->actingAs($admin)
            ->post('/api/settings/appearance/logo', [
                'logo' => UploadedFile::fake()->image('brand.png', 600, 400),
            ], ['Accept' => 'application/json']);

        $upload->assertOk()
            ->assertJsonPath('data.has_app_logo', true)
            ->assertJsonPath('data.app_logo_version', 1)
            ->assertJsonMissingPath('data.app_logo_path');

        $setting = AppearanceSetting::current();
        $this->assertNotNull($setting->app_logo_path);
        $this->assertStringStartsWith('logos/', $setting->app_logo_path);

        foreach (['64', '180', '192', '512', 'maskable-512'] as $size) {
            Storage::disk('local')->assertExists($setting->app_logo_path.'/logo-'.$size.'.png');
            $this->get('/api/branding/logo/'.$size)
                ->assertOk()
                ->assertHeader('X-Content-Type-Options', 'nosniff')
                ->assertHeader('Content-Type', 'image/png');
        }

        // Public branding endpoint and manifest reference the new versioned logo
        $this->getJson('/api/branding')
            ->assertOk()
            ->assertJsonPath('data.has_app_logo', true)
            ->assertJsonPath('data.app_logo_version', 1);

        $this->get('/api/branding/manifest.webmanifest')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertJsonPath('icons.0.sizes', '192x192')
            ->assertJsonPath('icons.1.sizes', '512x512')
            ->assertJsonPath('icons.2.purpose', 'maskable');

        // Delete removes generated directory cleanly
        $oldDir = $setting->app_logo_path;
        $this->actingAs($admin)
            ->deleteJson('/api/settings/appearance/logo')
            ->assertOk()
            ->assertJsonPath('data.has_app_logo', false);

        Storage::disk('local')->assertMissing($oldDir.'/logo-512.png');
        $this->get('/api/branding/logo/512')->assertStatus(404);
    }
}
