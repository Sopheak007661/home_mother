<?php

namespace Database\Seeders;

use App\Models\Invoice;
use App\Models\Province;
use App\Models\QrCode;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class DemoDataSeeder extends Seeder
{
    /**
     * Seed local sample data (invoices, items, viewer user, and placeholder QR codes).
     * Safe to run multiple times without creating duplicates.
     */
    public function run(): void
    {
        if (! app()->environment('local')) {
            return;
        }

        $adminEmail = trim((string) config('admin.email'));
        $admin = $adminEmail !== ''
            ? User::query()->where('email', $adminEmail)->first()
            : User::query()->where('role', 'admin')->first();

        if (! $admin) {
            throw new RuntimeException(
                'Admin user not found. Run AdminSeeder before DemoDataSeeder.'
            );
        }

        $viewerEmail = (string) config('admin.viewer_email', 'viewer@example.com');
        $viewerPassword = (string) config('admin.viewer_password');

        if ($viewerPassword === '') {
            throw new RuntimeException(
                'VIEWER_PASSWORD must be set in your .env file before running DemoDataSeeder.'
            );
        }

        $viewer = User::query()->firstOrCreate(
            ['email' => $viewerEmail],
            [
                'name' => 'Viewer',
                'password' => $viewerPassword,
                'role' => 'viewer',
                'email_verified_at' => now(),
            ]
        );

        if ($viewer->role !== 'viewer') {
            $viewer->update(['role' => 'viewer']);
        }

        $provinceIds = Province::query()->pluck('id', 'name_km');
        $exchangeRate = '4000.00';

        $invoicesData = [
            [
                'invoice_no' => 'INV-2026-0001',
                'invoice_date' => '2026-10-05',
                'customer_name' => 'ក្រុមហ៊ុន ស្រូវមាស',
                'currency' => 'USD',
                'items' => [
                    ['plate' => '3A-1234', 'from' => 'ភ្នំពេញ', 'to' => 'បាត់ដំបង', 'goods' => 'ជី', 'fee' => '220.00', 'is_paid' => true],
                    ['plate' => '3B-5678', 'from' => 'ភ្នំពេញ', 'to' => 'បន្ទាយមានជ័យ', 'goods' => 'ស៊ីម៉ងត៍', 'fee' => '260.00', 'is_paid' => true],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0002',
                'invoice_date' => '2026-10-22',
                'customer_name' => 'ដេប៉ូ សុខ ចាន់',
                'currency' => 'KHR',
                'items' => [
                    ['plate' => '2C-9012', 'from' => 'ភ្នំពេញ', 'to' => 'កំពង់ចាម', 'goods' => 'ដែក', 'fee' => '600000.00', 'is_paid' => true],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0003',
                'invoice_date' => '2026-11-03',
                'customer_name' => 'ហាង លី ហេង',
                'currency' => 'USD',
                'items' => [
                    ['plate' => '3D-3456', 'from' => 'ព្រះសីហនុ', 'to' => 'ភ្នំពេញ', 'goods' => 'គ្រឿងទេស', 'fee' => '190.00', 'is_paid' => true],
                    ['plate' => '3E-2468', 'from' => 'ភ្នំពេញ', 'to' => 'សៀមរាប', 'goods' => 'ភេសជ្ជៈ', 'fee' => '270.00', 'is_paid' => false],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0004',
                'invoice_date' => '2026-11-18',
                'customer_name' => 'អតិថិជន គ',
                'currency' => 'USD',
                'items' => [
                    ['plate' => '3D-3456', 'from' => 'ភ្នំពេញ', 'to' => 'ព្រះសីហនុ', 'goods' => 'ដែក', 'fee' => '150.00', 'is_paid' => false],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0005',
                'invoice_date' => '2026-12-05',
                'customer_name' => 'ក្រុមហ៊ុន ស្រូវមាស',
                'currency' => 'USD',
                'items' => [
                    ['plate' => '3A-1234', 'from' => 'បាត់ដំបង', 'to' => 'ភ្នំពេញ', 'goods' => 'អង្ករ', 'fee' => '240.00', 'is_paid' => true],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0006',
                'invoice_date' => '2026-12-24',
                'customer_name' => 'អតិថិជន ខ',
                'currency' => 'USD',
                'items' => [
                    ['plate' => '2C-9012', 'from' => 'ភ្នំពេញ', 'to' => 'កំពត', 'goods' => 'អំបិល', 'fee' => '320.00', 'is_paid' => true],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0007',
                'invoice_date' => '2026-12-26',
                'customer_name' => 'អតិថិជន ក',
                'currency' => 'USD',
                'items' => [
                    ['plate' => '3A-1234', 'from' => 'ភ្នំពេញ', 'to' => 'សៀមរាប', 'goods' => 'អង្ករ', 'fee' => '250.00', 'is_paid' => true],
                    ['plate' => '3B-5678', 'from' => 'ភ្នំពេញ', 'to' => 'បាត់ដំបង', 'goods' => 'ស៊ីម៉ងត៍', 'fee' => '180.00', 'is_paid' => false],
                ],
            ],
            [
                'invoice_no' => 'INV-2026-0008',
                'invoice_date' => '2026-12-29',
                'customer_name' => 'ដេប៉ូ សុខ ចាន់',
                'currency' => 'KHR',
                'items' => [
                    ['plate' => '3E-2468', 'from' => 'ភ្នំពេញ', 'to' => 'តាកែវ', 'goods' => 'ឥដ្ឋ', 'fee' => '480000.00', 'is_paid' => false],
                ],
            ],
        ];

        foreach ($invoicesData as $data) {
            $invoice = Invoice::withTrashed()->firstOrCreate(
                ['invoice_no' => $data['invoice_no']],
                [
                    'invoice_date' => $data['invoice_date'],
                    'customer_name' => $data['customer_name'],
                    'currency' => $data['currency'],
                    'exchange_rate' => $exchangeRate,
                    'created_by' => $admin->id,
                ]
            );

            // Seed items only when their invoice is newly created.
            if (! $invoice->wasRecentlyCreated) {
                continue;
            }

            foreach ($data['items'] as $item) {
                $originId = $provinceIds->get($item['from']);
                $destinationId = $provinceIds->get($item['to']);

                if (! $originId || ! $destinationId) {
                    throw new RuntimeException(
                        "Province not found for route {$item['from']} > {$item['to']}. Run ProvinceSeeder first."
                    );
                }

                $invoice->items()->create([
                    'truck_plate' => $item['plate'],
                    'origin_province_id' => $originId,
                    'destination_province_id' => $destinationId,
                    'goods_type' => $item['goods'],
                    'fee' => $item['fee'],
                    'fee_usd' => $this->calculateFeeUsd($item['fee'], $data['currency'], $exchangeRate),
                    'is_paid' => $item['is_paid'],
                ]);
            }
        }

        $qrCodesData = [
            ['name' => 'សុខ ដារ៉ា', 'truck_plate' => '3A-1234', 'image_path' => 'qr-codes/sample-3a-1234.svg'],
            ['name' => 'ចាន់ វិបុល', 'truck_plate' => '3B-5678', 'image_path' => 'qr-codes/sample-3b-5678.svg'],
            ['name' => 'ហេង ពិសិដ្ឋ', 'truck_plate' => '2C-9012', 'image_path' => 'qr-codes/sample-2c-9012.svg'],
        ];

        $publicDisk = Storage::disk('public');

        foreach ($qrCodesData as $qr) {
            if (! $publicDisk->exists($qr['image_path'])) {
                $publicDisk->put($qr['image_path'], $this->samplePlaceholderSvg($qr['truck_plate']));
            }

            QrCode::query()->firstOrCreate(
                [
                    'name' => $qr['name'],
                    'truck_plate' => $qr['truck_plate'],
                ],
                [
                    'image_path' => $qr['image_path'],
                    'created_by' => $admin->id,
                ]
            );
        }
    }

    /**
     * Convert fee to USD using exact decimal/integer math (no floating point).
     */
    private function calculateFeeUsd(string $fee, string $currency, string $exchangeRate): string
    {
        if ($currency === 'USD') {
            if (function_exists('bcadd')) {
                return bcadd($fee, '0', 4);
            }

            $cents = $this->decimalToCents($fee);

            return sprintf('%d.%04d', intdiv($cents, 100), ($cents % 100) * 100);
        }

        if (function_exists('bcdiv')) {
            return bcdiv($fee, $exchangeRate, 4);
        }

        $feeCents = $this->decimalToCents($fee);
        $rateCents = $this->decimalToCents($exchangeRate);
        $scaled = intdiv(($feeCents * 10000) + intdiv($rateCents, 2), $rateCents);

        return sprintf('%d.%04d', intdiv($scaled, 10000), $scaled % 10000);
    }

    private function decimalToCents(string $value): int
    {
        $parts = explode('.', trim($value), 2);
        $whole = (int) $parts[0];
        $fraction = str_pad(substr($parts[1] ?? '', 0, 2), 2, '0');

        return ($whole * 100) + (int) $fraction;
    }

    private function samplePlaceholderSvg(string $truckPlate): string
    {
        $escapedPlate = htmlspecialchars($truckPlate, ENT_QUOTES, 'UTF-8');

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320" role="img" aria-label="SAMPLE placeholder">
  <rect width="320" height="320" rx="16" fill="#f3f4f6" stroke="#9ca3af" stroke-width="4" stroke-dasharray="10 6"/>
  <rect x="36" y="36" width="248" height="248" rx="10" fill="#ffffff" stroke="#d1d5db" stroke-width="2"/>
  <text x="160" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#dc2626">SAMPLE</text>
  <text x="160" y="182" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#4b5563">NOT A REAL QR CODE</text>
  <text x="160" y="218" text-anchor="middle" font-family="monospace" font-size="18" font-weight="700" fill="#111827">{$escapedPlate}</text>
</svg>
SVG;
    }
}
