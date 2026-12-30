<?php

use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Laravel\Sanctum\Http\Middleware\AuthenticateSession;
use Laravel\Sanctum\Sanctum;

$frontendHost = parse_url((string) env('FRONTEND_URL', 'http://localhost:5173'), PHP_URL_HOST);
$frontendPort = parse_url((string) env('FRONTEND_URL', 'http://localhost:5173'), PHP_URL_PORT);
$defaultFrontendDomain = $frontendHost
    ? ($frontendPort ? "{$frontendHost}:{$frontendPort}" : $frontendHost)
    : 'localhost:5173';

return [
    'stateful' => array_values(array_filter(array_unique(array_map(
        'trim',
        explode(',', (string) env('SANCTUM_STATEFUL_DOMAINS', $defaultFrontendDomain.','.Sanctum::currentApplicationUrlWithPort()))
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
