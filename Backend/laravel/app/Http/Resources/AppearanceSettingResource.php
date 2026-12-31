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
        $logoPath = $this->resource?->getAttribute('app_logo_path');
        $hasLogo = is_string($logoPath) && $logoPath !== '';
        $version = $this->updated_at?->timestamp ?? 0;
        $logoVersion = (int) ($this->resource?->getAttribute('app_logo_version') ?? 0);

        return [
            'background_preset' => $this->background_preset,
            'accent_color' => $this->accent_color,
            'theme_mode' => $this->theme_mode,
            'has_background_image' => $hasImage,
            'background_image_url' => $hasImage
                ? '/api/settings/appearance/background?v='.$version
                : null,
            'has_app_logo' => $hasLogo,
            'app_logo_version' => $logoVersion,
            'app_logo_url' => $hasLogo ? '/api/branding/logo/512?v='.$logoVersion : null,
            'app_logo_urls' => $hasLogo
                ? [
                    'icon_64' => '/api/branding/logo/64?v='.$logoVersion,
                    'icon_180' => '/api/branding/logo/180?v='.$logoVersion,
                    'icon_192' => '/api/branding/logo/192?v='.$logoVersion,
                    'icon_512' => '/api/branding/logo/512?v='.$logoVersion,
                    'maskable_512' => '/api/branding/logo/maskable-512?v='.$logoVersion,
                ]
                : null,
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
