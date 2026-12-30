<?php

namespace App\Services;

class MoneyCalculator
{
    /**
     * Convert an invoice fee into USD using exact decimal/integer math (no floats).
     */
    public static function toUsd(string $fee, string $currency, string $exchangeRate): string
    {
        if ($currency === 'USD') {
            return self::format($fee, 4);
        }

        if (function_exists('bcdiv')) {
            return bcdiv($fee, $exchangeRate, 4);
        }

        $feeScaled = self::toScaledInt($fee, 2);
        $rateScaled = self::toScaledInt($exchangeRate, 2);

        if ($rateScaled <= 0) {
            return '0.0000';
        }

        $usdScaled = intdiv(($feeScaled * 10000) + intdiv($rateScaled, 2), $rateScaled);

        return self::fromScaledInt($usdScaled, 4);
    }

    /**
     * Add two decimal strings precisely without floating point arithmetic.
     */
    public static function add(string $a, string $b, int $scale = 4): string
    {
        if (function_exists('bcadd')) {
            return bcadd($a, $b, $scale);
        }

        $sum = self::toScaledInt($a, $scale) + self::toScaledInt($b, $scale);

        return self::fromScaledInt($sum, $scale);
    }

    /**
     * Normalize a numeric string to the exact given decimal scale.
     */
    public static function format(string $value, int $scale = 2): string
    {
        if (function_exists('bcadd')) {
            return bcadd($value, '0', $scale);
        }

        return self::fromScaledInt(self::toScaledInt($value, $scale), $scale);
    }

    private static function toScaledInt(string $value, int $scale): int
    {
        $trimmed = trim($value);
        $negative = str_starts_with($trimmed, '-');
        $unsigned = ltrim($trimmed, '+-');
        $parts = explode('.', $unsigned, 2);
        $whole = (int) ($parts[0] === '' ? '0' : $parts[0]);
        $fractionRaw = $parts[1] ?? '';
        $fraction = str_pad(substr($fractionRaw, 0, $scale), $scale, '0');
        $multiplier = 10 ** $scale;
        $scaled = ($whole * $multiplier) + ($scale > 0 ? (int) $fraction : 0);

        return $negative ? -$scaled : $scaled;
    }

    private static function fromScaledInt(int $value, int $scale): string
    {
        $negative = $value < 0;
        $abs = abs($value);
        $divisor = 10 ** $scale;
        $whole = intdiv($abs, $divisor);
        $fraction = str_pad((string) ($abs % $divisor), $scale, '0', STR_PAD_LEFT);
        $formatted = $scale > 0 ? "{$whole}.{$fraction}" : (string) $whole;

        return $negative && $abs > 0 ? "-{$formatted}" : $formatted;
    }
}
