<?php

namespace App\Http\Requests\Invoice;

use App\Models\Invoice;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        $invoice = $this->route('invoice');

        return $invoice instanceof Invoice && ($this->user()?->can('update', $invoice) ?? false);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'invoice_no' => ['prohibited'],
            'exchange_rate' => ['prohibited'],
            'created_by' => ['prohibited'],
            'role' => ['prohibited'],
            'invoice_date' => ['required', 'date_format:Y-m-d'],
            'customer_name' => ['required', 'string', 'max:255'],
            'currency' => ['required', Rule::in(['USD', 'KHR'])],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.truck_plate' => ['required', 'string', 'max:50'],
            'items.*.origin_province_id' => ['required', 'integer', 'exists:provinces,id'],
            'items.*.destination_province_id' => ['required', 'integer', 'exists:provinces,id'],
            'items.*.goods_type' => ['required', 'string', 'max:255'],
            'items.*.fee' => ['required', 'regex:/^\d{1,13}(\.\d{1,2})?$/', 'gt:0'],
            'items.*.fee_usd' => ['prohibited'],
            'items.*.is_paid' => ['sometimes', 'boolean'],
        ];
    }
}
