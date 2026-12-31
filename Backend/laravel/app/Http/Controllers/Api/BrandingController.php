<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppearanceSetting;
use App\Services\AppLogoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BrandingController extends Controller
{
    /**
     * Public read-only branding metadata so desktop tabs, login screens,
     * Android Chrome, and iOS Safari can discover the admin-managed app logo.
     */
    public function show(): JsonResponse
    {
        $hasColumns = AppearanceSetting::hasLogoColumns();
        $appearance = $hasColumns ? AppearanceSetting::currentOrDefault() : null;
        $hasLogo = $appearance !== null && is_string($appearance->app_logo_path) && $appearance->app_logo_path !== '';
        $version = $appearance !== null ? (int) ($appearance->app_logo_version ?? 0) : 0;

        return response()->json([
            'data' => [
                'has_app_logo' => $hasLogo,
                'app_logo_version' => $version,
                'app_logo_url' => $hasLogo ? '/api/branding/logo/512?v='.$version : null,
                'urls' => $hasLogo
                    ? [
                        'icon_64' => '/api/branding/logo/64?v='.$version,
                        'icon_180' => '/api/branding/logo/180?v='.$version,
                        'icon_192' => '/api/branding/logo/192?v='.$version,
                        'icon_512' => '/api/branding/logo/512?v='.$version,
                        'maskable_512' => '/api/branding/logo/maskable-512?v='.$version,
                    ]
                    : null,
            ],
        ])->header('Cache-Control', 'public, max-age=60');
    }

    /**
     * Serve the sanitized, GD-reencoded app logo PNG for a requested device size.
     */
    public function logo(string $size, AppLogoService $logoService): BinaryFileResponse
    {
        abort_unless(isset(AppLogoService::SIZE_FILES[$size]), 404);
        abort_unless(AppearanceSetting::hasLogoColumns(), 404);

        $appearance = AppearanceSetting::currentOrDefault();
        abort_if(empty($appearance->app_logo_path), 404);

        $fullPath = $logoService->resolveIconPath($appearance->app_logo_path, $size);
        abort_if($fullPath === null, 404);

        return response()->file($fullPath, [
            'Content-Type' => 'image/png',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=300',
        ]);
    }

    /**
     * Serve a dynamic Web App Manifest pointing Android/desktop launchers
     * at the admin-managed logo icons (with safe fallback to static defaults).
     */
    public function manifest(Request $request): Response
    {
        $hasColumns = AppearanceSetting::hasLogoColumns();
        $appearance = $hasColumns ? AppearanceSetting::currentOrDefault() : null;
        $hasLogo = $appearance !== null && is_string($appearance->app_logo_path) && $appearance->app_logo_path !== '';
        $version = $appearance !== null ? (int) ($appearance->app_logo_version ?? 0) : 0;

        $allowedOrigins = config('cors.allowed_origins', []);
        $originParam = rtrim(trim((string) $request->query('origin', '')), '/');
        $appOrigin = '';
        if ($originParam !== '' && in_array($originParam, $allowedOrigins, true)) {
            $appOrigin = $originParam;
        } elseif (! empty($allowedOrigins[0]) && is_string($allowedOrigins[0])) {
            $appOrigin = rtrim($allowedOrigins[0], '/');
        }

        $apiBase = rtrim($request->getSchemeAndHttpHost(), '/');
        $startUrl = $appOrigin !== '' ? $appOrigin.'/' : '/';

        $icons = $hasLogo
            ? [
                [
                    'src' => $apiBase.'/api/branding/logo/192?v='.$version,
                    'sizes' => '192x192',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => $apiBase.'/api/branding/logo/512?v='.$version,
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => $apiBase.'/api/branding/logo/maskable-512?v='.$version,
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'maskable',
                ],
            ]
            : [
                [
                    'src' => $startUrl.'pwa-192x192.png',
                    'sizes' => '192x192',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => $startUrl.'pwa-512x512.png',
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'any',
                ],
                [
                    'src' => $startUrl.'pwa-maskable-512x512.png',
                    'sizes' => '512x512',
                    'type' => 'image/png',
                    'purpose' => 'maskable',
                ],
            ];

        $manifest = [
            'id' => $startUrl,
            'name' => 'ប្រព័ន្ធវិក្កយបត្រដឹកជញ្ជូន',
            'short_name' => 'វិក្កយបត្រ',
            'description' => 'ប្រព័ន្ធគ្រប់គ្រងវិក្កយបត្រដឹកជញ្ជូនឡានទំនិញ និងរបាយការណ៍។',
            'lang' => 'km',
            'theme_color' => '#0F766E',
            'background_color' => '#0B1120',
            'display' => 'standalone',
            'start_url' => $startUrl,
            'scope' => $startUrl,
            'icons' => $icons,
        ];

        $json = json_encode($manifest, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);

        return response($json, 200, [
            'Content-Type' => 'application/manifest+json; charset=utf-8',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=60',
        ]);
    }
}
