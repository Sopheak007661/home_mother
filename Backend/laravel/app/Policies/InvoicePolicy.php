<?php

namespace App\Policies;

use App\Models\Invoice;
use App\Models\User;

class InvoicePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isActive();
    }

    public function view(User $user, Invoice $invoice): bool
    {
        return $user->isActive();
    }

    public function create(User $user): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    public function update(User $user, Invoice $invoice): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    public function delete(User $user, Invoice $invoice): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    public function markPaid(User $user, Invoice $invoice): bool
    {
        return $user->isActive() && $user->isAdmin();
    }
}
