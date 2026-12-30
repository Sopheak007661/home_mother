<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\Province;
use App\Models\QrCode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthorizationApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_viewer_has_read_only_access(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $viewer = User::factory()->create(['role' => 'viewer', 'is_active' => true]);
        $origin = Province::query()->create(['name_km' => 'ភ្នំពេញ', 'name_en' => 'Phnom Penh']);
        $dest = Province::query()->create(['name_km' => 'សៀមរាប', 'name_en' => 'Siem Reap']);

        $invoice = Invoice::query()->create([
            'invoice_no' => 'INV-2026-0001',
            'invoice_date' => '2026-12-01',
            'customer_name' => 'Customer A',
            'currency' => 'USD',
            'exchange_rate' => '4000.00',
            'created_by' => $admin->id,
        ]);

        $item = $invoice->items()->create([
            'truck_plate' => '3A-1234',
            'origin_province_id' => $origin->id,
            'destination_province_id' => $dest->id,
            'goods_type' => 'Rice',
            'fee' => '200.00',
            'fee_usd' => '200.0000',
            'is_paid' => false,
        ]);

        $qr = QrCode::query()->create([
            'name' => 'Driver A',
            'truck_plate' => '3A-1234',
            'image_path' => 'qr-codes/fake.png',
            'created_by' => $admin->id,
        ]);

        Sanctum::actingAs($viewer);

        $this->getJson('/api/dashboard')->assertOk();
        $this->getJson('/api/invoices')->assertOk();
        $this->getJson("/api/invoices/{$invoice->id}")->assertOk();
        $this->getJson('/api/provinces')->assertOk();
        $this->getJson('/api/qr-codes')->assertOk();
        $this->getJson('/api/settings/exchange-rate')->assertOk();

        $this->postJson('/api/invoices', [
            'invoice_date' => '2026-12-02',
            'customer_name' => 'Blocked',
            'currency' => 'USD',
            'items' => [[
                'truck_plate' => '3A-1234',
                'origin_province_id' => $origin->id,
                'destination_province_id' => $dest->id,
                'goods_type' => 'Rice',
                'fee' => '100.00',
            ]],
        ])->assertStatus(403);

        $this->deleteJson("/api/invoices/{$invoice->id}")->assertStatus(403);
        $this->patchJson("/api/invoices/{$invoice->id}/items/{$item->id}/payment", ['is_paid' => true])
            ->assertStatus(403);
        $this->postJson('/api/qr-codes', [
            'name' => 'Driver B',
            'truck_plate' => '3B-5678',
            'image' => UploadedFile::fake()->image('qr.png'),
        ])->assertStatus(403);
        $this->deleteJson("/api/qr-codes/{$qr->id}")->assertStatus(403);
        $this->getJson('/api/users')->assertStatus(403);
        $this->postJson('/api/users', [
            'name' => 'New Viewer',
            'email' => 'new@example.com',
            'password' => 'StrongPass123!',
        ])->assertStatus(403);
        $this->putJson('/api/settings/exchange-rate', ['exchange_rate' => '4100'])->assertStatus(403);
    }

    public function test_disabled_viewer_is_blocked_on_protected_routes(): void
    {
        $viewer = User::factory()->create(['role' => 'viewer', 'is_active' => false]);

        Sanctum::actingAs($viewer);

        $this->getJson('/api/invoices')->assertStatus(403);
    }
}
