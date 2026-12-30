<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Services\MoneyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Invoice::class);

        $items = InvoiceItem::query()
            ->with(['invoice:id,invoice_date', 'destinationProvince:id,name_km,name_en'])
            ->whereHas('invoice')
            ->get();

        $totalUsd = '0.0000';
        $paidUsd = '0.0000';
        $unpaidUsd = '0.0000';

        /** @var array<string, array{month: string, total_usd: string, paid_usd: string, unpaid_usd: string, item_count: int}> $byMonth */
        $byMonth = [];

        /** @var array<int, array{province_id: int, name_km: string, name_en: string, total_usd: string, paid_usd: string, unpaid_usd: string, item_count: int}> $byDestination */
        $byDestination = [];

        foreach ($items as $item) {
            $feeUsd = (string) $item->fee_usd;
            $totalUsd = MoneyCalculator::add($totalUsd, $feeUsd, 4);

            if ($item->is_paid) {
                $paidUsd = MoneyCalculator::add($paidUsd, $feeUsd, 4);
            } else {
                $unpaidUsd = MoneyCalculator::add($unpaidUsd, $feeUsd, 4);
            }

            $monthKey = $item->invoice?->invoice_date?->format('Y-m') ?? 'unknown';
            if (! isset($byMonth[$monthKey])) {
                $byMonth[$monthKey] = [
                    'month' => $monthKey,
                    'total_usd' => '0.0000',
                    'paid_usd' => '0.0000',
                    'unpaid_usd' => '0.0000',
                    'item_count' => 0,
                ];
            }

            $byMonth[$monthKey]['total_usd'] = MoneyCalculator::add($byMonth[$monthKey]['total_usd'], $feeUsd, 4);
            $byMonth[$monthKey]['item_count']++;

            if ($item->is_paid) {
                $byMonth[$monthKey]['paid_usd'] = MoneyCalculator::add($byMonth[$monthKey]['paid_usd'], $feeUsd, 4);
            } else {
                $byMonth[$monthKey]['unpaid_usd'] = MoneyCalculator::add($byMonth[$monthKey]['unpaid_usd'], $feeUsd, 4);
            }

            $province = $item->destinationProvince;
            if ($province) {
                $pid = (int) $province->id;
                if (! isset($byDestination[$pid])) {
                    $byDestination[$pid] = [
                        'province_id' => $pid,
                        'name_km' => $province->name_km,
                        'name_en' => $province->name_en,
                        'total_usd' => '0.0000',
                        'paid_usd' => '0.0000',
                        'unpaid_usd' => '0.0000',
                        'item_count' => 0,
                    ];
                }

                $byDestination[$pid]['total_usd'] = MoneyCalculator::add($byDestination[$pid]['total_usd'], $feeUsd, 4);
                $byDestination[$pid]['item_count']++;

                if ($item->is_paid) {
                    $byDestination[$pid]['paid_usd'] = MoneyCalculator::add($byDestination[$pid]['paid_usd'], $feeUsd, 4);
                } else {
                    $byDestination[$pid]['unpaid_usd'] = MoneyCalculator::add($byDestination[$pid]['unpaid_usd'], $feeUsd, 4);
                }
            }
        }

        ksort($byMonth);

        $destinations = array_values($byDestination);
        usort($destinations, function (array $a, array $b): int {
            if (function_exists('bccomp')) {
                return bccomp($b['total_usd'], $a['total_usd'], 4);
            }

            return strcmp(
                str_pad($b['total_usd'], 24, '0', STR_PAD_LEFT),
                str_pad($a['total_usd'], 24, '0', STR_PAD_LEFT)
            );
        });

        return response()->json([
            'data' => [
                'total_usd' => $totalUsd,
                'paid_usd' => $paidUsd,
                'unpaid_usd' => $unpaidUsd,
                'invoice_count' => Invoice::query()->count(),
                'item_count' => $items->count(),
                'by_month' => array_values($byMonth),
                'by_destination' => $destinations,
            ],
        ]);
    }
}
