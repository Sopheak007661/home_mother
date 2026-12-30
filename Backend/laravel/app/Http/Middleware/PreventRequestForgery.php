<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\PreventRequestForgery as Middleware;
use Symfony\Component\HttpFoundation\Cookie;

class PreventRequestForgery extends Middleware
{
    public const COOKIE_NAME = 'TRANSPORT-XSRF-TOKEN';

    /**
     * Create a new CSRF token cookie with an app-specific name so it does not
     * collide with XSRF-TOKEN cookies set by other apps on the same domain.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  array  $config
     * @return \Symfony\Component\HttpFoundation\Cookie
     */
    protected function newCookie($request, $config)
    {
        return new Cookie(
            self::COOKIE_NAME,
            $request->session()->token(),
            $this->availableAt(60 * $config['lifetime']),
            $config['path'],
            $config['domain'],
            $config['secure'],
            false,
            false,
            $config['same_site'] ?? null,
            $config['partitioned'] ?? false,
        );
    }
}
