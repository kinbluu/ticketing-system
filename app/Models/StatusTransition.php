<?php

namespace App\Models;

use App\Enums\AssetStatus;
use Database\Factories\StatusTransitionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $ticket_type_id
 * @property int $from_status_id
 * @property int $to_status_id
 * @property AssetStatus|null $asset_status
 * @property-read Status $toStatus
 */
#[Fillable(['ticket_type_id', 'from_status_id', 'to_status_id', 'asset_status'])]
class StatusTransition extends Model
{
    /** @use HasFactory<StatusTransitionFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['asset_status' => AssetStatus::class];
    }

    /**
     * @return BelongsTo<TicketType, $this>
     */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
    }

    /**
     * @return BelongsTo<Status, $this>
     */
    public function fromStatus(): BelongsTo
    {
        return $this->belongsTo(Status::class, 'from_status_id');
    }

    /**
     * @return BelongsTo<Status, $this>
     */
    public function toStatus(): BelongsTo
    {
        return $this->belongsTo(Status::class, 'to_status_id');
    }
}
