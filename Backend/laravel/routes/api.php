<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BrandingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\ProvinceController;
use App\Http\Controllers\Api\QrCodeController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])
    ->middleware('throttle:login')
    ->name('api.auth.login');

// Public read-only app branding so browser tabs, login screens, iOS, and Android launchers can fetch the logo.
Route::get('/branding', [BrandingController::class, 'show'])
    ->name('api.branding.show');
Route::get('/branding/logo/{size}', [BrandingController::class, 'logo'])
    ->whereIn('size', ['64', '180', '192', '512', 'maskable-512'])
    ->name('api.branding.logo');
Route::get('/branding/manifest.webmanifest', [BrandingController::class, 'manifest'])
    ->name('api.branding.manifest');

Route::middleware(['auth:sanctum', 'active', 'throttle:api'])->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout'])->name('api.auth.logout');
    Route::get('/auth/me', [AuthController::class, 'me'])->name('api.auth.me');

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('api.dashboard');
    Route::get('/provinces', [ProvinceController::class, 'index'])->name('api.provinces.index');

    Route::get('/settings/exchange-rate', [SettingController::class, 'showExchangeRate'])
        ->name('api.settings.exchange-rate.show');
    Route::put('/settings/exchange-rate', [SettingController::class, 'updateExchangeRate'])
        ->name('api.settings.exchange-rate.update');

    Route::get('/settings/appearance', [SettingController::class, 'showAppearance'])
        ->name('api.settings.appearance.show');
    Route::put('/settings/appearance', [SettingController::class, 'updateAppearance'])
        ->name('api.settings.appearance.update');
    Route::post('/settings/appearance/background', [SettingController::class, 'uploadBackground'])
        ->middleware('throttle:uploads')
        ->name('api.settings.appearance.background.upload');
    Route::get('/settings/appearance/background', [SettingController::class, 'backgroundImage'])
        ->name('api.settings.appearance.background.show');
    Route::delete('/settings/appearance/background', [SettingController::class, 'deleteBackground'])
        ->name('api.settings.appearance.background.delete');
    Route::post('/settings/appearance/reset', [SettingController::class, 'resetAppearance'])
        ->name('api.settings.appearance.reset');
    Route::post('/settings/appearance/logo', [SettingController::class, 'uploadLogo'])
        ->middleware('throttle:uploads')
        ->name('api.settings.appearance.logo.upload');
    Route::delete('/settings/appearance/logo', [SettingController::class, 'deleteLogo'])
        ->name('api.settings.appearance.logo.delete');

    Route::get('/invoices', [InvoiceController::class, 'index'])->name('api.invoices.index');
    Route::get('/invoices/suggestions', [InvoiceController::class, 'suggestions'])->name('api.invoices.suggestions');
    Route::post('/invoices', [InvoiceController::class, 'store'])->name('api.invoices.store');
    Route::get('/invoices/{invoice}', [InvoiceController::class, 'show'])
        ->whereNumber('invoice')
        ->name('api.invoices.show');
    Route::put('/invoices/{invoice}', [InvoiceController::class, 'update'])
        ->whereNumber('invoice')
        ->name('api.invoices.update');
    Route::delete('/invoices/{invoice}', [InvoiceController::class, 'destroy'])
        ->whereNumber('invoice')
        ->name('api.invoices.destroy');
    Route::patch('/invoices/{invoice}/items/{item}/payment', [InvoiceController::class, 'updateItemPayment'])
        ->whereNumber(['invoice', 'item'])
        ->name('api.invoices.items.payment');

    Route::get('/qr-codes', [QrCodeController::class, 'index'])->name('api.qr-codes.index');
    Route::post('/qr-codes', [QrCodeController::class, 'store'])
        ->middleware('throttle:uploads')
        ->name('api.qr-codes.store');
    Route::get('/qr-codes/{qrCode}/image', [QrCodeController::class, 'image'])
        ->name('api.qr-codes.image');
    Route::delete('/qr-codes/{qrCode}', [QrCodeController::class, 'destroy'])
        ->name('api.qr-codes.destroy');

    Route::get('/users', [UserController::class, 'index'])->name('api.users.index');
    Route::post('/users', [UserController::class, 'store'])->name('api.users.store');
    Route::patch('/users/{user}/status', [UserController::class, 'updateStatus'])
        ->name('api.users.status');
    Route::put('/users/{user}/password', [UserController::class, 'resetPassword'])
        ->name('api.users.password');
});
