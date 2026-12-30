<?php

namespace App\Http\Resources;

use App\Services\MoneyCalculator;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Invoice
 */
class InvoiceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $items = $this->relationLoaded('items') ? $this->items : collect();

        $totalFee = '0.00';
        $totalFeeUsd = '0.0000';
        $paidTotalUsd = '0.0000';
        $unpaidTotalUsd = '0.0000';
        $paidCount = 0;

        foreach ($items as $item) {
            $fee = (string) $item->fee;
            $feeUsd = (string) $item->fee_usd;
            $totalFee = MoneyCalculator::add($totalFee, $fee, 2);
            $totalFeeUsd = MoneyCalculator::add($totalFeeUsd, $feeUsd, 4);

            if ($item->is_paid) {
                $paidTotalUsd = MoneyCalculator::add($paidTotalUsd, $feeUsd, 4);
                $paidCount++;
            } else {
                $unpaidTotalUsd = MoneyCalculator::add($unpaidTotalUsd, $feeUsd, 4);
            }
        }

        $itemCount = $items->count();
        $paymentStatus = match (true) {
            $itemCount === 0 => 'unpaid',
            $paidCount === $itemCount => 'paid',
            $paidCount === 0 => 'unpaid',
            default => 'partial',
        };

        return [
            'id' => $this->id,
            'invoice_no' => $this->invoice_no,
            'invoice_date' => $this->invoice_date?->toDateString(),
            'customer_name' => $this->customer_name,
            'currency' => $this->currency,
            'exchange_rate' => (string) $this->exchange_rate,
            'total_fee' => $totalFee,
            'total_fee_usd' => $totalFeeUsd,
            'paid_total_usd' => $paidTotalUsd,
            'unpaid_total_usd' => $unpaidTotalUsd,
            'payment_status' => $paymentStatus,
            'creator' => UserResource::make($this->whenLoaded('creator')),
            'items' => InvoiceItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
