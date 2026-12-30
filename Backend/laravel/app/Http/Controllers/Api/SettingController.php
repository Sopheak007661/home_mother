<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Setting\UpdateExchangeRateRequest;
use App\Http\Resources\SettingResource;
use App\Models\Setting;
use App\Services\AuditLogger;
use App\Services\MoneyCalculator;

class SettingController extends Controller
{
    public function showExchangeRate(): SettingResource
    {
        $this->authorize('viewAny', Setting::class);

        $setting = Setting::query()->firstOrNew(
            ['key' => 'exchange_rate'],
            ['value' => '4000']
        );

        return SettingResource::make($setting);
    }

    public function updateExchangeRate(UpdateExchangeRateRequest $request): SettingResource
    {
        $rate = MoneyCalculator::format((string) $request->validated('exchange_rate'), 2);

        $setting = Setting::query()->updateOrCreate(
            ['key' => 'exchange_rate'],
            ['value' => $rate]
        );

        AuditLogger::log('setting.exchange_rate_updated', $request, [
            'key' => 'exchange_rate',
            'value' => $rate,
        ]);

        return SettingResource::make($setting);
    }
}
