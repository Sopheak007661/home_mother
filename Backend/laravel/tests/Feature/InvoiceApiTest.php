<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\Province;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InvoiceApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private Province $phnomPenh;

    private Province $battambang;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $this->phnomPenh = Province::query()->create(['name_km' => 'ភ្នំពេញ', 'name_en' => 'Phnom Penh']);
        $this->battambang = Province::query()->create(['name_km' => 'បាត់ដំបង', 'name_en' => 'Battambang']);
        Setting::query()->create(['key' => 'exchange_rate', 'value' => '4000']);
    }

    public function test_admin_can_create_khr_invoice_with_server_computed_totals_and_sequence(): void
    {
        Sanctum::actingAs($this->admin);

        Invoice::query()->create([
            'invoice_no' => 'INV-2026-0008',
            'invoice_date' => '2026-12-20',
            'customer_name' => 'Existing',
            'currency' => 'USD',
            'exchange_rate' => '4000.00',
            'created_by' => $this->admin->id,
        ]);

        $response = $this->postJson('/api/invoices', [
            'invoice_date' => '2026-12-29',
            'customer_name' => 'ដេប៉ូ សុខ ចាន់',
            'currency' => 'KHR',
            'items' => [
                [
                    'truck_plate' => '2C-9012',
                    'origin_province_id' => $this->phnomPenh->id,
                    'destination_province_id' => $this->battambang->id,
                    'goods_type' => 'ដែក',
                    'fee' => '600000',
                    'is_paid' => true,
                ],
                [
                    'truck_plate' => '3E-2468',
                    'origin_province_id' => $this->phnomPenh->id,
                    'destination_province_id' => $this->battambang->id,
                    'goods_type' => 'ឥដ្ឋ',
                    'fee' => '480000',
                    'is_paid' => false,
                ],
            ],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.invoice_no', 'INV-2026-0009')
            ->assertJsonPath('data.exchange_rate', '4000.00')
            ->assertJsonPath('data.total_fee', '1080000.00')
            ->assertJsonPath('data.total_fee_usd', '270.0000')
            ->assertJsonPath('data.paid_total_usd', '150.0000')
            ->assertJsonPath('data.unpaid_total_usd', '120.0000')
            ->assertJsonPath('data.payment_status', 'partial');
    }

    public function test_invoice_rejects_server_controlled_spoofed_fields(): void
    {
        Sanctum::actingAs($this->admin);

        $this->postJson('/api/invoices', [
            'invoice_no' => 'INV-2099-9999',
            'exchange_rate' => '100',
            'created_by' => 999,
            'invoice_date' => '2026-12-29',
            'customer_name' => 'Spoofer',
            'currency' => 'USD',
            'items' => [
                [
                    'truck_plate' => '3A-1234',
                    'origin_province_id' => $this->phnomPenh->id,
                    'destination_province_id' => $this->battambang->id,
                    'goods_type' => 'Rice',
                    'fee' => '200',
                    'fee_usd' => '1',
                ],
            ],
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['invoice_no', 'exchange_rate', 'created_by', 'items.0.fee_usd']);
    }

    public function test_search_date_filter_pagination_mark_paid_and_soft_delete(): void
    {
        Sanctum::actingAs($this->admin);

        $first = $this->postJson('/api/invoices', [
            'invoice_date' => '2026-10-05',
            'customer_name' => 'Alpha Rice',
            'currency' => 'USD',
            'items' => [[
                'truck_plate' => '3A-1234',
                'origin_province_id' => $this->phnomPenh->id,
                'destination_province_id' => $this->battambang->id,
                'goods_type' => 'Rice',
                'fee' => '220',
                'is_paid' => false,
            ]],
        ])->assertStatus(201)->json('data');

        $this->postJson('/api/invoices', [
            'invoice_date' => '2026-12-20',
            'customer_name' => 'Beta Cement',
            'currency' => 'USD',
            'items' => [[
                'truck_plate' => '9Z-9999',
                'origin_province_id' => $this->phnomPenh->id,
                'destination_province_id' => $this->battambang->id,
                'goods_type' => 'Cement',
                'fee' => '300',
                'is_paid' => true,
            ]],
        ])->assertStatus(201);

        $this->getJson('/api/invoices?search=9Z-9999')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.customer_name', 'Beta Cement');

        $this->getJson('/api/invoices?from_date=2026-12-01&to_date=2026-12-31&per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 1);

        $itemId = $first['items'][0]['id'];
        $this->patchJson("/api/invoices/{$first['id']}/items/{$itemId}/payment", ['is_paid' => true])
            ->assertOk()
            ->assertJsonPath('data.is_paid', true);

        $this->deleteJson("/api/invoices/{$first['id']}")->assertOk();
        $this->assertSoftDeleted('invoices', ['id' => $first['id']]);
    }
}
