<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['ticket_type_id', 'sequence', 'division_id'])]
class TicketTypeApprovalStep extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['sequence' => 'integer'];
    }

    /**
     * @return BelongsTo<TicketType, $this>
     */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
    }

    /**
     * @return BelongsTo<Division, $this>
     */
    public function division(): BelongsTo
    {
        return $this->belongsTo(Division::class);
    }

    /**
     * @return HasMany<TicketApproval, $this>
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(TicketApproval::class);
    }
}
