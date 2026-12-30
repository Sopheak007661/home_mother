<?php

namespace App\Services;

use App\Models\Invoice;
use Illuminate\Support\Facades\DB;

class InvoiceNumberGenerator
{
    /**
     * Generate the next sequential invoice number for the given year safely under concurrency.
     * Must be called inside a database transaction (or wraps itself safely in one).
     */
    public function nextForYear(int $year): string
    {
        return DB::transaction(function () use ($year): string {
            $now = now();

            DB::table('invoice_sequences')->insertOrIgnore([
                'year' => $year,
                'last_number' => 0,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $sequence = DB::table('invoice_sequences')
                ->where('year', $year)
                ->lockForUpdate()
                ->first();

            $prefix = sprintf('INV-%04d-', $year);
            $existingMax = $this->maxExistingNumber($prefix);
            $nextNumber = max((int) ($sequence->last_number ?? 0), $existingMax) + 1;

            DB::table('invoice_sequences')
                ->where('year', $year)
                ->update([
                    'last_number' => $nextNumber,
                    'updated_at' => $now,
                ]);

            return sprintf('INV-%04d-%04d', $year, $nextNumber);
        });
    }

    private function maxExistingNumber(string $prefix): int
    {
        $max = 0;
        $escapedPrefix = preg_quote($prefix, '/');

        $numbers = Invoice::withTrashed()
            ->where('invoice_no', 'like', $prefix.'%')
            ->pluck('invoice_no');

        foreach ($numbers as $invoiceNo) {
            if (preg_match('/^'.$escapedPrefix.'(\d+)$/', (string) $invoiceNo, $matches) === 1) {
                $num = (int) $matches[1];
                if ($num > $max) {
                    $max = $num;
                }
            }
        }

        return $max;
    }
}
