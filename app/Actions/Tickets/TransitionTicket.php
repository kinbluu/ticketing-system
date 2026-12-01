<?php

namespace App\Actions\Tickets;

use App\Models\Status;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class TransitionTicket
{
    public function handle(Ticket $ticket, Status $status, User $actor): void
    {
        DB::transaction(function () use ($ticket, $status, $actor): void {
            $from = $ticket->status;

            $ticket->forceFill([
                'status_id' => $status->id,
                'resolved_at' => $status->is_closed ? now() : null,
            ])->save();

            activity()
                ->performedOn($ticket)
                ->causedBy($actor)
                ->withProperties(['from' => $from->name, 'to' => $status->name])
                ->log('Status diubah dari '.$from->name.' ke '.$status->name);
        });
    }
}
