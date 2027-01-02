<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Setting\UpdateAppearanceRequest;
use App\Http\Requests\Setting\UpdateExchangeRateRequest;
use App\Http\Requests\Setting\UploadBackgroundRequest;
use App\Http\Requests\Setting\UploadLogoRequest;
use App\Http\Resources\AppearanceSettingResource;
use App\Http\Resources\SettingResource;
use App\Models\AppearanceSetting;
use App\Models\Setting;
use App\Services\AppearanceImageService;
use App\Services\AppLogoService;
use App\Services\AuditLogger;
use App\Services\MoneyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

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

    public function showAppearance(): AppearanceSettingResource
    {
        $this->authorize('viewAny', Setting::class);

        return AppearanceSettingResource::make(AppearanceSetting::currentOrDefault());
    }

    public function updateAppearance(UpdateAppearanceRequest $request): AppearanceSettingResource
    {
        $validated = $request->validated();
        $appearance = AppearanceSetting::current();

        $appearance->fill([
            'background_preset' => $validated['background_preset'],
            'accent_color' => $validated['accent_color'],
            'theme_mode' => $validated['theme_mode'],
            'updated_by' => $request->user()->id,
        ]);
        $appearance->save();

        AuditLogger::log('setting.appearance_updated', $request, [
            'background_preset' => $appearance->background_preset,
            'accent_color' => $appearance->accent_color,
            'theme_mode' => $appearance->theme_mode,
        ]);

        return AppearanceSettingResource::make($appearance);
    }

    public function uploadBackground(
        UploadBackgroundRequest $request,
        AppearanceImageService $imageService
    ): AppearanceSettingResource {
        $appearance = AppearanceSetting::current();
        $oldPath = $appearance->background_image_path;

        $newPath = $imageService->store($request->file('image'));

        $appearance->background_image_path = $newPath;
        $appearance->updated_by = $request->user()->id;
        $appearance->save();

        $imageService->delete($oldPath);

        AuditLogger::log('setting.appearance_background_uploaded', $request, [
            'has_background_image' => true,
        ]);

        return AppearanceSettingResource::make($appearance);
    }

    public function backgroundImage(AppearanceImageService $imageService): BinaryFileResponse
    {
        $this->authorize('viewAny', Setting::class);

        $appearance = AppearanceSetting::currentOrDefault();
        abort_if(empty($appearance->background_image_path), 404);

        $fullPath = $imageService->resolvePrivatePath($appearance->background_image_path);
        abort_if($fullPath === null, 404);

        return response()->file($fullPath, [
            'Content-Type' => 'image/png',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function deleteBackground(
        Request $request,
        AppearanceImageService $imageService
    ): AppearanceSettingResource {
        $this->authorize('update', Setting::class);

        $appearance = AppearanceSetting::current();
        $oldPath = $appearance->background_image_path;

        $appearance->background_image_path = null;
        $appearance->updated_by = $request->user()->id;
        $appearance->save();

        $imageService->delete($oldPath);

        AuditLogger::log('setting.appearance_background_deleted', $request, [
            'has_background_image' => false,
        ]);

        return AppearanceSettingResource::make($appearance);
    }

    public function resetAppearance(
        Request $request,
        AppearanceImageService $imageService
    ): AppearanceSettingResource {
        $this->authorize('update', Setting::class);

        $appearance = AppearanceSetting::current();
        $oldPath = $appearance->background_image_path;

        $appearance->fill([
            'background_preset' => AppearanceSetting::DEFAULT_PRESET,
            'accent_color' => AppearanceSetting::DEFAULT_ACCENT,
            'theme_mode' => AppearanceSetting::DEFAULT_THEME_MODE,
            'background_image_path' => null,
            'updated_by' => $request->user()->id,
        ]);
        $appearance->save();

        $imageService->delete($oldPath);

        AuditLogger::log('setting.appearance_reset', $request, [
            'background_preset' => $appearance->background_preset,
            'accent_color' => $appearance->accent_color,
            'theme_mode' => $appearance->theme_mode,
        ]);

        return AppearanceSettingResource::make($appearance);
    }

    public function uploadLogo(
        UploadLogoRequest $request,
        AppLogoService $logoService
    ): AppearanceSettingResource|JsonResponse {
        if (! AppearanceSetting::hasLogoColumns()) {
            return response()->json([
                'message' => 'Logo storage is not initialized yet. Please run database migrations (php artisan migrate --force) on the backend server.',
            ], 503);
        }

        $appearance = AppearanceSetting::current();
        $oldDir = $appearance->app_logo_path;

        $newDir = $logoService->store($request->file('logo'));

        try {
            $appearance->app_logo_path = $newDir;
            $appearance->app_logo_version = ((int) $appearance->app_logo_version) + 1;
            $appearance->updated_by = $request->user()->id;
            $appearance->save();
        } catch (\Throwable $e) {
            $logoService->delete($newDir);
            throw $e;
        }

        $logoService->delete($oldDir);

        AuditLogger::log('setting.app_logo_uploaded', $request, [
            'has_app_logo' => true,
            'app_logo_version' => $appearance->app_logo_version,
        ]);

        return AppearanceSettingResource::make($appearance);
    }

    public function deleteLogo(
        Request $request,
        AppLogoService $logoService
    ): AppearanceSettingResource|JsonResponse {
        $this->authorize('update', Setting::class);

        if (! AppearanceSetting::hasLogoColumns()) {
            return response()->json([
                'message' => 'Logo storage is not initialized yet. Please run database migrations (php artisan migrate --force) on the backend server.',
            ], 503);
        }

        $appearance = AppearanceSetting::current();
        $oldDir = $appearance->app_logo_path;

        $appearance->app_logo_path = null;
        $appearance->app_logo_version = ((int) $appearance->app_logo_version) + 1;
        $appearance->updated_by = $request->user()->id;
        $appearance->save();

        $logoService->delete($oldDir);

        AuditLogger::log('setting.app_logo_deleted', $request, [
            'has_app_logo' => false,
            'app_logo_version' => $appearance->app_logo_version,
        ]);

        return AppearanceSettingResource::make($appearance);
    }
}
