<?php

namespace App\Actions\Assets;

use App\Enums\AssetStatus;
use App\Models\AssetCategory;
use App\Models\Division;
use App\Models\Location;
use App\Models\User;

/**
 * Opsi pilihan aset yang dipakai form aset dan form konversi item Purchase.
 */
final class AssetOptions
{
    /**
     * @return array<int, array{value: string, label: string}>
     */
    public function categories(): array
    {
        return AssetCategory::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(fn (AssetCategory $category): array => [
                'value' => (string) $category->id,
                'label' => $category->name,
            ])
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public function locations(): array
    {
        return Location::query()
            ->where('is_active', true)
            ->with('parent.parent')
            ->get()
            ->map(fn (Location $location): array => [
                'value' => (string) $location->id,
                'label' => $location->path(),
            ])
            ->sortBy('label')
            ->values()
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public function holders(): array
    {
        return User::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(fn (User $user): array => ['value' => (string) $user->id, 'label' => $user->name])
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public function divisions(): array
    {
        return Division::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(fn (Division $division): array => ['value' => (string) $division->id, 'label' => $division->name])
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public function statuses(): array
    {
        return array_map(
            fn (AssetStatus $status): array => ['value' => $status->value, 'label' => $status->label()],
            AssetStatus::cases(),
        );
    }
}
