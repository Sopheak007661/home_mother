<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name_km', 'name_en'])]
class Province extends Model
{
    public $timestamps = false;

    /**
     * @return HasMany<InvoiceItem, $this>
     */
    public function originInvoiceItems(): HasMany
    {
        return $this->hasMany(InvoiceItem::class, 'origin_province_id');
    }

    /**
     * @return HasMany<InvoiceItem, $this>
     */
    public function destinationInvoiceItems(): HasMany
    {
        return $this->hasMany(InvoiceItem::class, 'destination_province_id');
    }
}
