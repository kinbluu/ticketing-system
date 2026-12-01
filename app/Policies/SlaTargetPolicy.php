<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\SlaTarget;
use App\Models\User;

class SlaTargetPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Admin;
    }

    public function update(User $user, SlaTarget $target): bool
    {
        return $user->role === UserRole::Admin;
    }
}
