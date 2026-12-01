<?php

namespace App\Actions\Assets;

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\AssetHistory;
use App\Models\Ticket;
use App\Models\User;

/**
 * Mencatat perubahan aset ke `asset_histories`: perubahan status yang dipicu
 * transisi tiket Sarana maupun perubahan atribut dari form aset.
 */
class RecordAssetHistory
{
    /**
     * @param  array<string, array{from: string|null, to: string|null}>  $changes
     */
    public function handle(
        Asset $asset,
        ?User $actor = null,
        array $changes = [],
        ?Ticket $ticket = null,
        ?AssetStatus $fromStatus = null,
        ?AssetStatus $toStatus = null,
    ): AssetHistory {
        return AssetHistory::query()->create([
            'asset_id' => $asset->id,
            'user_id' => $actor?->id,
            'ticket_id' => $ticket?->id,
            'from_status' => $fromStatus?->value,
            'to_status' => $toStatus?->value,
            'changes' => $changes === [] ? null : $changes,
        ]);
    }
}
