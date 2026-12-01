<?php

namespace App\Models;

use App\Enums\TicketApprovalStatus;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $ticket_id
 * @property int $ticket_type_approval_step_id
 * @property int|null $approver_id
 * @property TicketApprovalStatus $status
 * @property string|null $note
 * @property CarbonInterface|null $decided_at
 * @property-read TicketTypeApprovalStep $step
 * @property-read User|null $approver
 */
#[Fillable(['ticket_id', 'ticket_type_approval_step_id', 'approver_id', 'status', 'note', 'decided_at'])]
class TicketApproval extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => TicketApprovalStatus::class,
            'decided_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Ticket, $this>
     */
    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    /**
     * @return BelongsTo<TicketTypeApprovalStep, $this>
     */
    public function step(): BelongsTo
    {
        return $this->belongsTo(TicketTypeApprovalStep::class, 'ticket_type_approval_step_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approver_id');
    }
}
