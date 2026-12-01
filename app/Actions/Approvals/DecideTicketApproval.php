<?php

namespace App\Actions\Approvals;

use App\Actions\Tickets\TransitionTicket;
use App\Enums\TicketApprovalStatus;
use App\Models\Status;
use App\Models\Ticket;
use App\Models\User;
use App\Notifications\TicketNotifier;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Menyimpan keputusan approver pada langkah aktif dan menjalankan akibatnya:
 * penolakan menghentikan urutan dan menutup tiket, persetujuan terakhir
 * membuka tahap berikutnya sesuai konfigurasi transisi (APR-02).
 */
final class DecideTicketApproval
{
    public function __construct(
        private readonly TransitionTicket $transitionTicket,
        private readonly TicketNotifier $notifier,
    ) {}

    public function handle(Ticket $ticket, User $actor, bool $approve, ?string $note): void
    {
        DB::transaction(function () use ($ticket, $actor, $approve, $note): void {
            $approval = $ticket->activeApproval();

            if ($approval === null || $approval->approver_id !== $actor->id) {
                throw ValidationException::withMessages([
                    'decision' => 'Kamu bukan approver pada langkah aktif tiket ini.',
                ]);
            }

            $approval->forceFill([
                'status' => $approve ? TicketApprovalStatus::Approved : TicketApprovalStatus::Rejected,
                'note' => $note,
                'decided_at' => now(),
            ])->save();

            activity()
                ->performedOn($ticket)
                ->causedBy($actor)
                ->withProperties([
                    'step' => $approval->step->sequence,
                    'status' => $approval->status->value,
                ])
                ->log($approve ? 'Langkah approval disetujui' : 'Langkah approval ditolak');

            if (! $approve) {
                $this->moveTo($ticket, $actor, closed: true);
                $this->notifier->approvalDecided($ticket->refresh(), false);

                return;
            }

            if ($ticket->approvals()->where('status', TicketApprovalStatus::Pending)->exists()) {
                $this->notifier->approvalRequested($ticket->refresh());

                return;
            }

            $this->moveTo($ticket, $actor, closed: false);
            $this->notifier->approvalDecided($ticket->refresh(), true);
        });
    }

    private function moveTo(Ticket $ticket, User $actor, bool $closed): void
    {
        $target = $ticket->nextStatuses()->first(
            fn (Status $status): bool => $status->is_closed === $closed,
        );

        if ($target === null || ! $ticket->canTransitionTo($target)) {
            return;
        }

        $this->transitionTicket->handle($ticket->refresh(), $target, $actor);
    }
}
