<?php

namespace App\Http\Requests\QrCode;

use App\Models\QrCode;
use Illuminate\Foundation\Http\FormRequest;

class StoreQrCodeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', QrCode::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'created_by' => ['prohibited'],
            'role' => ['prohibited'],
            'name' => ['required', 'string', 'max:255'],
            'truck_plate' => ['required', 'string', 'max:50'],
            'image' => [
                'required',
                'file',
                'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:2048',
            ],
        ];
    }
}
