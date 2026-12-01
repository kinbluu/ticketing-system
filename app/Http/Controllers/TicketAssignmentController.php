<?php

namespace App\Http\Controllers;

use App\Actions\Tickets\AssignTicket;
use App\Http\Requests\Tickets\UpdateTicketAssignmentRequest;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TicketAssignmentController extends Controller
{
    public function update(UpdateTicketAssignmentRequest $request, Ticket $ticket, AssignTicket $assignTicket): RedirectResponse
    {
        $assignTicket->handle(
            $ticket,
            $request->filled('team_id') ? $request->integer('team_id') : null,
            $request->filled('assignee_id') ? $request->integer('assignee_id') : null,
            $request->user(),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Assignment tiket diperbarui.']);

        return back();
    }
}
