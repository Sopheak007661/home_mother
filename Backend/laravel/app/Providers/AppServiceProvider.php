<?php

namespace App\Providers;

use App\Models\Invoice;
use App\Models\QrCode;
use App\Models\Setting;
use App\Models\User;
use App\Policies\InvoicePolicy;
use App\Policies\QrCodePolicy;
use App\Policies\SettingPolicy;
use App\Policies\UserPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Invoice::class, InvoicePolicy::class);
        Gate::policy(QrCode::class, QrCodePolicy::class);
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(Setting::class, SettingPolicy::class);

        RateLimiter::for('login', function (Request $request): Limit {
            $email = Str::lower(trim((string) $request->input('email', '')));

            return Limit::perMinute(5)
                ->by($email.'|'.$request->ip())
                ->response(fn () => response()->json([
                    'message' => 'Too many login attempts. Please try again in a minute.',
                ], 429));
        });

        RateLimiter::for('api', function (Request $request): Limit {
            $key = $request->user()?->id ? 'user:'.$request->user()->id : 'ip:'.$request->ip();

            return Limit::perMinute(60)->by($key);
        });

        RateLimiter::for('uploads', function (Request $request): Limit {
            $key = $request->user()?->id ? 'upload:user:'.$request->user()->id : 'upload:ip:'.$request->ip();

            return Limit::perMinute(20)->by($key);
        });
    }
}
