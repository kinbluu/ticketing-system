<?php

namespace App\Http\Controllers;

use App\Enums\TicketCommentType;
use App\Http\Requests\Tickets\StoreTicketCommentRequest;
use App\Models\Ticket;
use App\Notifications\TicketNotifier;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TicketCommentController extends Controller
{
    public function __construct(private readonly TicketNotifier $notifier) {}

    public function store(StoreTicketCommentRequest $request, Ticket $ticket): RedirectResponse
    {
        $user = $request->user();
        $type = TicketCommentType::from($request->string('type')->value());

        $ticket->comments()->create([
            'user_id' => $user->id,
            'type' => $type,
            'body' => $request->string('body')->value(),
        ]);

        if ($type === TicketCommentType::Public && $ticket->first_responded_at === null && $ticket->requester_id !== $user->id) {
            $ticket->forceFill(['first_responded_at' => now()])->save();
        }

        activity()
            ->performedOn($ticket)
            ->causedBy($user)
            ->withProperties(['internal' => $type === TicketCommentType::Internal])
            ->log($type === TicketCommentType::Internal ? 'Catatan internal ditambahkan' : 'Komentar publik ditambahkan');

        $this->notifier->commented($ticket, $user, $type === TicketCommentType::Internal);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Balasan tersimpan.']);

        return back();
    }
}
