<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    public function create(User $user): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    public function updateStatus(User $user, User $target): bool
    {
        return $user->isActive()
            && $user->isAdmin()
            && ! $target->isAdmin()
            && $user->id !== $target->id;
    }

    public function resetPassword(User $user, User $target): bool
    {
        return $user->isActive()
            && $user->isAdmin()
            && ! $target->isAdmin();
    }
}
