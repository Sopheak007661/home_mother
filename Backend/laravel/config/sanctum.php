<?php

use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Laravel\Sanctum\Http\Middleware\AuthenticateSession;
use Laravel\Sanctum\Sanctum;

$defaultFrontendDomains = array_values(array_filter(array_map(
    static function (string $url): ?string {
        $url = trim($url);
        if ($url === '') {
            return null;
        }
        $host = parse_url($url, PHP_URL_HOST);
        $port = parse_url($url, PHP_URL_PORT);

        return $host ? ($port ? "{$host}:{$port}" : $host) : null;
    },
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
        'trim',
        explode(',', $statefulDomains),
    )))),

    'guard' => ['web'],

    'expiration' => null,

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

    'middleware' => [
        'authenticate_session' => AuthenticateSession::class,
        'encrypt_cookies' => EncryptCookies::class,
        'validate_csrf_token' => ValidateCsrfToken::class,
    ],
];
