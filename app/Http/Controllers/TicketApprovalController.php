<?php

namespace App\Http\Controllers;

use App\Actions\Approvals\DecideTicketApproval;
use App\Http\Requests\Tickets\DecideTicketApprovalRequest;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class TicketApprovalController extends Controller
{
    public function update(
        DecideTicketApprovalRequest $request,
        Ticket $ticket,
        DecideTicketApproval $decideTicketApproval,
    ): RedirectResponse {
        $approve = $request->string('decision')->value() === 'approve';

        $decideTicketApproval->handle(
            $ticket,
            $request->user(),
            $approve,
            $request->filled('note') ? $request->string('note')->value() : null,
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $approve ? 'Langkah approval disetujui.' : 'Pengajuan ditolak.',
        ]);

        return back();
    }
}
