<?php

namespace Tests\Feature;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class ProductionConfigTest extends TestCase
{
    public function test_proxy_headers_mark_request_secure_and_preserve_client_ip(): void
    {
        Route::get('/_test/proxy-check', fn (Request $request) => response()->json([
            'secure' => $request->isSecure(),
            'ip' => $request->ip(),
        ]));

        $response = $this->withHeaders([
            'X-Forwarded-Proto' => 'https',
            'X-Forwarded-Port' => '443',
            'X-Forwarded-For' => '203.0.113.42',
        ])->getJson('/_test/proxy-check');

        $response->assertOk()
            ->assertJsonPath('secure', true)
            ->assertJsonPath('ip', '203.0.113.42')
            ->assertHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    public function test_cors_allows_configured_origin_with_credentials_and_never_wildcard(): void
    {
        $allowedOrigins = config('cors.allowed_origins');

        $this->assertNotContains('*', $allowedOrigins);
        $this->assertTrue((bool) config('cors.supports_credentials'));
        $this->assertContains('X-XSRF-TOKEN', config('cors.allowed_headers'));
        $this->assertNotEmpty(config('sanctum.stateful'));
    }

    public function test_cors_preflight_allows_configured_frontend_origin(): void
    {
        $origin = config('cors.allowed_origins')[0] ?? 'http://localhost:5173';

        $this->withHeaders([
            'Origin' => $origin,
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'content-type,x-xsrf-token',
        ])
            ->options('/api/auth/login')
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }
}
