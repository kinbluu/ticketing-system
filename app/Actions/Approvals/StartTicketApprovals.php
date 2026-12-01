<?php

namespace App\Actions\Approvals;

use App\Enums\TicketApprovalStatus;
use App\Models\Ticket;
use App\Models\TicketTypeApprovalStep;
use App\Models\User;

/**
 * Membentuk baris approval linear untuk tiket yang jenisnya membutuhkan
 * persetujuan. Langkah pertama memakai relasi atasan atau kepala divisi
 * requester; langkah berikutnya memakai kepala divisi pada konfigurasi (APR-01).
 */
final class StartTicketApprovals
{
    public function handle(Ticket $ticket): void
    {
        if ($ticket->approvals()->exists()) {
            return;
        }

        $requester = $ticket->requester;

        foreach ($ticket->type->approvalSteps()->with('division')->get() as $step) {
            $ticket->approvals()->create([
                'ticket_type_approval_step_id' => $step->id,
                'approver_id' => $this->approverFor($requester, $step),
                'status' => TicketApprovalStatus::Pending,
            ]);
        }
    }

    private function approverFor(User $requester, TicketTypeApprovalStep $step): ?int
    {
        if ($step->sequence === 1 || $step->division_id === null) {
            return $requester->supervisor_id ?? $requester->division?->head_id;
        }

        if ($step->division?->head_id !== null) {
            return $step->division->head_id;
        }

        return User::query()
            ->where('division_id', $step->division_id)
            ->whereIn('role', ['approver', 'admin'])
            ->orderBy('id')
            ->value('id');
    }
}
