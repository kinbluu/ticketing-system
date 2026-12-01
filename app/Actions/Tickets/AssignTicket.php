<?php

namespace App\Actions\Tickets;

use App\Models\Ticket;
use App\Models\User;
use App\Notifications\TicketNotifier;

final class AssignTicket
{
    public function __construct(private readonly TicketNotifier $notifier) {}

    public function handle(Ticket $ticket, ?int $teamId, ?int $assigneeId, User $actor): void
    {
        $previousAssignee = $ticket->assignee_id;

        $ticket->forceFill([
            'team_id' => $teamId,
            'assignee_id' => $assigneeId,
        ])->save();

        activity()
            ->performedOn($ticket)
            ->causedBy($actor)
            ->withProperties(['team_id' => $teamId, 'assignee_id' => $assigneeId])
            ->log('Tim atau assignee diperbarui');

        if ($assigneeId !== null && $assigneeId !== $previousAssignee) {
            $this->notifier->assigned($ticket->refresh(), $actor);
        }
    }
}
