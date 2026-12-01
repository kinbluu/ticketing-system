<?php

namespace App\Http\Controllers;

use App\Actions\Tickets\TransitionTicket;
use App\Http\Requests\Tickets\UpdateTicketStatusRequest;
use App\Models\Status;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TicketStatusController extends Controller
{
    public function update(UpdateTicketStatusRequest $request, Ticket $ticket, TransitionTicket $transitionTicket): RedirectResponse
    {
        $status = Status::query()->findOrFail($request->integer('status_id'));

        $transitionTicket->handle($ticket, $status, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Status tiket menjadi '.$status->name.'.']);

        return back();
    }
}
