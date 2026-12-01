<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\User;

/**
 * Semua karyawan boleh membaca aset agar pelaporan kerusakan dan scan QR
 * berjalan. Pengelolaan data aset dibatasi untuk admin (D-21).
 */
class AssetPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Asset $asset): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Admin;
    }

    public function update(User $user, Asset $asset): bool
    {
        return $user->role === UserRole::Admin;
    }

    public function delete(User $user, Asset $asset): bool
    {
        return $user->role === UserRole::Admin;
    }
}
