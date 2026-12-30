<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    /**
     * Seed default application settings (idempotent).
     */
    public function run(): void
    {
        Setting::query()->updateOrCreate(
            ['key' => 'exchange_rate'],
            ['value' => '4000']
        );
    }
}
