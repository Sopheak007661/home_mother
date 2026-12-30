<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    private const GENERIC_LOGIN_ERROR = 'Invalid email or password.';

    public function login(LoginRequest $request): JsonResponse|UserResource
    {
        $email = Str::lower(trim($request->validated('email')));
        $password = (string) $request->validated('password');

        $user = User::query()->where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password) || ! $user->isActive()) {
            AuditLogger::log('auth.login_failed', $request, [
                'email' => $email,
            ]);

            return response()->json([
                'message' => self::GENERIC_LOGIN_ERROR,
            ], 422);
        }

        Auth::guard('web')->login($user);

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        AuditLogger::log('auth.login_succeeded', $request, [
            'user_id' => $user->id,
            'role' => $user->role,
        ]);

        return UserResource::make($user);
    }

    public function logout(Request $request): JsonResponse
    {
        $userId = $request->user()?->id;

        AuditLogger::log('auth.logout', $request, [
            'user_id' => $userId,
        ]);

        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    public function me(Request $request): UserResource
    {
        return UserResource::make($request->user());
    }
}
