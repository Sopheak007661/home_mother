<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Services\MoneyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Invoice::class);

        $totals = DB::table('invoice_items')
            ->join('invoices', 'invoices.id', '=', 'invoice_items.invoice_id')
            ->whereNull('invoices.deleted_at')
            ->selectRaw('
                COUNT(invoice_items.id) AS item_count,
                COALESCE(SUM(invoice_items.fee_usd), 0) AS total_usd,
                COALESCE(SUM(CASE WHEN invoice_items.is_paid = 1 THEN invoice_items.fee_usd ELSE 0 END), 0) AS paid_usd,
                COALESCE(SUM(CASE WHEN invoice_items.is_paid = 0 THEN invoice_items.fee_usd ELSE 0 END), 0) AS unpaid_usd
            ')
            ->first();

        $invoiceCount = (int) DB::table('invoices')
            ->whereNull('deleted_at')
            ->count();

        $driver = DB::connection()->getDriverName();
        $monthExpr = $driver === 'sqlite'
            ? "strftime('%Y-%m', invoices.invoice_date)"
            : "DATE_FORMAT(invoices.invoice_date, '%Y-%m')";

        $byMonthRows = DB::table('invoice_items')
            ->join('invoices', 'invoices.id', '=', 'invoice_items.invoice_id')
            ->whereNull('invoices.deleted_at')
            ->selectRaw("
                {$monthExpr} AS month,
                COUNT(invoice_items.id) AS item_count,
                COALESCE(SUM(invoice_items.fee_usd), 0) AS total_usd,
                COALESCE(SUM(CASE WHEN invoice_items.is_paid = 1 THEN invoice_items.fee_usd ELSE 0 END), 0) AS paid_usd,
                COALESCE(SUM(CASE WHEN invoice_items.is_paid = 0 THEN invoice_items.fee_usd ELSE 0 END), 0) AS unpaid_usd
            ")
            ->groupByRaw($monthExpr)
            ->orderBy('month')
            ->get();

        $byDestinationRows = DB::table('invoice_items')
            ->join('invoices', 'invoices.id', '=', 'invoice_items.invoice_id')
            ->join('provinces', 'provinces.id', '=', 'invoice_items.destination_province_id')
            ->whereNull('invoices.deleted_at')
            ->selectRaw('
                provinces.id AS province_id,
                provinces.name_km,
                provinces.name_en,
                COUNT(invoice_items.id) AS item_count,
                COALESCE(SUM(invoice_items.fee_usd), 0) AS total_usd,
                COALESCE(SUM(CASE WHEN invoice_items.is_paid = 1 THEN invoice_items.fee_usd ELSE 0 END), 0) AS paid_usd,
                COALESCE(SUM(CASE WHEN invoice_items.is_paid = 0 THEN invoice_items.fee_usd ELSE 0 END), 0) AS unpaid_usd
            ')
            ->groupBy('provinces.id', 'provinces.name_km', 'provinces.name_en')
            ->orderByDesc('total_usd')
            ->get();

        $byMonth = $byMonthRows->map(fn (object $row): array => [
            'month' => (string) $row->month,
            'total_usd' => MoneyCalculator::format((string) $row->total_usd, 4),
            'paid_usd' => MoneyCalculator::format((string) $row->paid_usd, 4),
            'unpaid_usd' => MoneyCalculator::format((string) $row->unpaid_usd, 4),
            'item_count' => (int) $row->item_count,
        ])->values()->all();

        $byDestination = $byDestinationRows->map(fn (object $row): array => [
            'province_id' => (int) $row->province_id,
            'name_km' => (string) $row->name_km,
            'name_en' => (string) $row->name_en,
            'total_usd' => MoneyCalculator::format((string) $row->total_usd, 4),
            'paid_usd' => MoneyCalculator::format((string) $row->paid_usd, 4),
            'unpaid_usd' => MoneyCalculator::format((string) $row->unpaid_usd, 4),
            'item_count' => (int) $row->item_count,
        ])->values()->all();

        return response()->json([
            'data' => [
                'total_usd' => MoneyCalculator::format((string) ($totals->total_usd ?? '0'), 4),
                'paid_usd' => MoneyCalculator::format((string) ($totals->paid_usd ?? '0'), 4),
                'unpaid_usd' => MoneyCalculator::format((string) ($totals->unpaid_usd ?? '0'), 4),
                'invoice_count' => $invoiceCount,
                'item_count' => (int) ($totals->item_count ?? 0),
                'by_month' => $byMonth,
                'by_destination' => $byDestination,
            ],
        ]);
    }
}
