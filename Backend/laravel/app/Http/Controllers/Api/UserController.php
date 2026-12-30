<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\ResetUserPasswordRequest;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserStatusRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('viewAny', User::class);

        return UserResource::collection(
            User::query()->orderBy('id')->get()
        );
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Role and active state are always enforced on the server.
        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => Str::lower(trim($validated['email'])),
            'password' => $validated['password'],
            'role' => 'viewer',
            'is_active' => true,
        ]);

        AuditLogger::log('user.created', $request, [
            'target_user_id' => $user->id,
            'target_email' => $user->email,
            'role' => $user->role,
        ]);

        return UserResource::make($user)
            ->response()
            ->setStatusCode(201);
    }

    public function updateStatus(UpdateUserStatusRequest $request, User $user): UserResource
    {
        $isActive = (bool) $request->validated('is_active');

        $user->update([
            'is_active' => $isActive,
        ]);

        if (! $isActive) {
            $this->terminateUserSessions($user);
        }

        AuditLogger::log('user.status_updated', $request, [
            'target_user_id' => $user->id,
            'target_email' => $user->email,
            'is_active' => $isActive,
        ]);

        return UserResource::make($user);
    }

    public function resetPassword(ResetUserPasswordRequest $request, User $user): JsonResponse
    {
        $user->update([
            'password' => $request->validated('password'),
        ]);

        $this->terminateUserSessions($user);

        AuditLogger::log('user.password_reset', $request, [
            'target_user_id' => $user->id,
            'target_email' => $user->email,
        ]);

        return response()->json([
            'message' => 'Password reset successfully.',
        ]);
    }

    private function terminateUserSessions(User $user): void
    {
        if (config('session.driver') === 'database') {
            DB::table(config('session.table', 'sessions'))
                ->where('user_id', $user->id)
                ->delete();
        }
    }
}
