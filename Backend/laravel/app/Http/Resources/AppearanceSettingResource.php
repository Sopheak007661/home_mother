<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AppearanceSettingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $hasImage = is_string($this->background_image_path) && $this->background_image_path !== '';
        $version = $this->updated_at?->timestamp ?? 0;

        return [
            'background_preset' => $this->background_preset,
            'accent_color' => $this->accent_color,
            'theme_mode' => $this->theme_mode,
            'has_background_image' => $hasImage,
            'background_image_url' => $hasImage
                ? '/api/settings/appearance/background?v='.$version
                : null,
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
