<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AuditLogger
{
    private const REDACTED_KEYS = [
        'password',
        'password_confirmation',
        'current_password',
        'token',
        'remember_token',
        'secret',
    ];

    /**
     * Record a security or domain audit event without logging passwords or secrets.
     *
     * @param  array<string, mixed>  $context
     */
    public static function log(string $event, ?Request $request = null, array $context = []): void
    {
        $user = $request?->user();
        $sanitized = self::redact($context);

        Log::channel('audit')->info($event, [
            'event' => $event,
            'actor_id' => $user?->id,
            'actor_email' => $user?->email,
            'ip' => $request?->ip(),
            'context' => $sanitized,
        ]);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private static function redact(array $data): array
    {
        $clean = [];

        foreach ($data as $key => $value) {
            if (is_string($key) && in_array(strtolower($key), self::REDACTED_KEYS, true)) {
                continue;
            }

            if (is_array($value)) {
                $clean[$key] = self::redact($value);
            } else {
                $clean[$key] = $value;
            }
        }

        return $clean;
    }
}
