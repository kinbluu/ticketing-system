<?php

namespace App\Actions\Tickets;

use App\Models\Ticket;
use App\Models\User;

final class AssignTicket
{
    public function handle(Ticket $ticket, ?int $teamId, ?int $assigneeId, User $actor): void
    {
        $ticket->forceFill([
            'team_id' => $teamId,
            'assignee_id' => $assigneeId,
        ])->save();

        activity()
            ->performedOn($ticket)
            ->causedBy($actor)
            ->withProperties(['team_id' => $teamId, 'assignee_id' => $assigneeId])
            ->log('Tim atau assignee diperbarui');
    }
}
