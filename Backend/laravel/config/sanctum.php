<?php

use App\Http\Middleware\PreventRequestForgery;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Laravel\Sanctum\Http\Middleware\AuthenticateSession;
use Laravel\Sanctum\Sanctum;

$normalizeDomain = static function (string $value): ?string {
    $value = trim($value);
    if ($value === '') {
        return null;
    }

    if (str_contains($value, '://')) {
        $host = parse_url($value, PHP_URL_HOST);
        $port = parse_url($value, PHP_URL_PORT);

        return $host ? ($port ? "{$host}:{$port}" : $host) : null;
    }

    $value = trim(explode('/', $value)[0]);

    return $value !== '' ? $value : null;
};

$defaultFrontendDomains = array_values(array_filter(array_map(
    $normalizeDomain,
    explode(',', (string) env('FRONTEND_URL', 'http://localhost:5173')),
)));

if ($defaultFrontendDomains === []) {
    $defaultFrontendDomains = ['localhost:5173'];
}

$rawStateful = trim((string) env('SANCTUM_STATEFUL_DOMAINS', ''));
$statefulDomains = $rawStateful !== ''
    ? $rawStateful
    : implode(',', $defaultFrontendDomains).','.Sanctum::currentApplicationUrlWithPort();

return [
    'stateful' => array_values(array_filter(array_unique(array_map(
        $normalizeDomain,
        explode(',', $statefulDomains),
    )))),

    'guard' => ['web'],

    'expiration' => null,

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

    'middleware' => [
        'authenticate_session' => AuthenticateSession::class,
        'encrypt_cookies' => EncryptCookies::class,
        'validate_csrf_token' => PreventRequestForgery::class,
        'prevent_request_forgery' => PreventRequestForgery::class,
    ],
];
