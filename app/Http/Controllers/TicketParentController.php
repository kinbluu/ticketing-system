<?php

namespace App\Http\Controllers;

use App\Http\Requests\Tickets\LinkTicketRequest;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class TicketParentController extends Controller
{
    public function store(LinkTicketRequest $request, Ticket $ticket): RedirectResponse
    {
        $parent = Ticket::query()->where('code', $request->string('parent_code'))->firstOrFail();

        $ticket->forceFill(['parent_id' => $parent->id])->save();

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->withProperties(['parent' => $parent->code])
            ->log('Ditautkan ke tiket '.$parent->code);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tiket parent ditautkan.']);

        return back();
    }

    public function destroy(Request $request, Ticket $ticket): RedirectResponse
    {
        Gate::authorize('link', $ticket);

        $ticket->forceFill(['parent_id' => null])->save();

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->log('Tautan tiket parent dilepas');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tautan parent dilepas.']);

        return back();
    }
}
