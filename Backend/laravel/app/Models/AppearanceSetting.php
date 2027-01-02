<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class AppearanceSetting extends Model
{
    public const DEFAULT_PRESET = 'clean';

    public const DEFAULT_ACCENT = 'teal';

    public const DEFAULT_THEME_MODE = 'light';

    /**
     * @var list<string>
     */
    public const PRESETS = [
        'clean',
        'ocean',
        'sky',
        'meadow',
        'sunset',
        'lavender',
        'sand',
        'slate',
    ];

    /**
     * @var list<string>
     */
    public const ACCENTS = [
        'teal',
        'blue',
        'emerald',
        'indigo',
        'amber',
        'rose',
        'violet',
        'slate',
    ];

    /**
     * @var list<string>
     */
    public const THEME_MODES = [
        'light',
        'dark',
    ];

    protected $fillable = [
        'background_preset',
        'accent_color',
        'theme_mode',
        'background_image_path',
        'app_logo_path',
        'app_logo_version',
        'updated_by',
    ];

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Safely check whether the app logo migration columns exist on the database table.
     */
    public static function hasLogoColumns(): bool
    {
        try {
            return Schema::hasColumns('appearance_settings', ['app_logo_path', 'app_logo_version']);
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * Return the shared singleton appearance setting record, creating defaults if missing.
     */
    public static function current(): self
    {
        return static::query()->firstOrCreate(
            ['id' => 1],
            [
                'background_preset' => self::DEFAULT_PRESET,
                'accent_color' => self::DEFAULT_ACCENT,
                'theme_mode' => self::DEFAULT_THEME_MODE,
            ]
        );
    }

    /**
     * Return saved appearance settings or in-memory defaults (no DB write on GET).
     */
    public static function currentOrDefault(): self
    {
        $defaults = [
            'background_preset' => self::DEFAULT_PRESET,
            'accent_color' => self::DEFAULT_ACCENT,
            'theme_mode' => self::DEFAULT_THEME_MODE,
        ];

        try {
            return static::query()->find(1) ?? new static($defaults);
        } catch (\Throwable) {
            return new static($defaults);
        }
    }
}
