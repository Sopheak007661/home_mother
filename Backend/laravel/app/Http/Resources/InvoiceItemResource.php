<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\InvoiceItem
 */
class InvoiceItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'invoice_id' => $this->invoice_id,
            'truck_plate' => $this->truck_plate,
            'origin_province_id' => $this->origin_province_id,
            'destination_province_id' => $this->destination_province_id,
            'origin_province' => ProvinceResource::make($this->whenLoaded('originProvince')),
            'destination_province' => ProvinceResource::make($this->whenLoaded('destinationProvince')),
            'goods_type' => $this->goods_type,
            'fee' => (string) $this->fee,
            'fee_usd' => (string) $this->fee_usd,
            'is_paid' => (bool) $this->is_paid,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
