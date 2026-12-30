<?php

namespace App\Http\Requests\Setting;

use App\Models\AppearanceSetting;
use App\Models\Setting;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAppearanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', Setting::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'background_preset' => ['required', 'string', Rule::in(AppearanceSetting::PRESETS)],
            'accent_color' => ['required', 'string', Rule::in(AppearanceSetting::ACCENTS)],
            'theme_mode' => ['required', 'string', Rule::in(AppearanceSetting::THEME_MODES)],
        ];
    }
}
