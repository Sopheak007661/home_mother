<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\Province;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_returns_exact_totals_monthly_and_destination_breakdowns(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        $origin = Province::query()->create(['name_km' => 'ភ្នំពេញ', 'name_en' => 'Phnom Penh']);
        $battambang = Province::query()->create(['name_km' => 'បាត់ដំបង', 'name_en' => 'Battambang']);
        $takeo = Province::query()->create(['name_km' => 'តាកែវ', 'name_en' => 'Takeo']);

        $inv1 = Invoice::query()->create([
            'invoice_no' => 'INV-2026-0001',
            'invoice_date' => '2026-10-05',
            'customer_name' => 'A',
            'currency' => 'USD',
            'exchange_rate' => '4000.00',
            'created_by' => $admin->id,
        ]);
        $inv1->items()->create([
            'truck_plate' => '3A-1234',
            'origin_province_id' => $origin->id,
            'destination_province_id' => $battambang->id,
            'goods_type' => 'Rice',
            'fee' => '220.00',
            'fee_usd' => '220.0000',
            'is_paid' => true,
        ]);

        $inv2 = Invoice::query()->create([
            'invoice_no' => 'INV-2026-0002',
            'invoice_date' => '2026-12-29',
            'customer_name' => 'B',
            'currency' => 'KHR',
            'exchange_rate' => '4000.00',
            'created_by' => $admin->id,
        ]);
        $inv2->items()->create([
            'truck_plate' => '3E-2468',
            'origin_province_id' => $origin->id,
            'destination_province_id' => $takeo->id,
            'goods_type' => 'Bricks',
            'fee' => '480000.00',
            'fee_usd' => '120.0000',
            'is_paid' => false,
        ]);

        $deleted = Invoice::query()->create([
            'invoice_no' => 'INV-2026-0003',
            'invoice_date' => '2026-12-29',
            'customer_name' => 'Deleted',
            'currency' => 'USD',
            'exchange_rate' => '4000.00',
            'created_by' => $admin->id,
        ]);
        $deleted->items()->create([
            'truck_plate' => '3Z-0000',
            'origin_province_id' => $origin->id,
            'destination_province_id' => $takeo->id,
            'goods_type' => 'Ignore',
            'fee' => '999.00',
            'fee_usd' => '999.0000',
            'is_paid' => true,
        ]);
        $deleted->delete();

        Sanctum::actingAs($admin);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total_usd', '340.0000')
            ->assertJsonPath('data.paid_usd', '220.0000')
            ->assertJsonPath('data.unpaid_usd', '120.0000')
            ->assertJsonPath('data.invoice_count', 2)
            ->assertJsonPath('data.item_count', 2)
            ->assertJsonCount(2, 'data.by_month')
            ->assertJsonPath('data.by_month.0.month', '2026-10')
            ->assertJsonPath('data.by_month.1.month', '2026-12')
            ->assertJsonPath('data.by_destination.0.name_en', 'Battambang')
            ->assertJsonPath('data.by_destination.1.name_en', 'Takeo');
    }
}
