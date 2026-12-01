<?php

namespace App\Notifications;

use App\Enums\UserRole;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Notification;

/**
 * Menentukan penerima berizin untuk tiap peristiwa tiket. Catatan internal
 * hanya dikirim ke staf tim penangan (NTF-01).
 */
class TicketNotifier
{
    public function created(Ticket $ticket): void
    {
        $this->send($this->teamStaff($ticket), new TicketNotification(
            kind: 'created',
            ticketCode: $ticket->code,
            title: 'Tiket baru '.$ticket->code,
            message: $ticket->title.' masuk ke antrean tim.',
        ));
    }

    public function assigned(Ticket $ticket, ?User $actor = null): void
    {
        $assignee = $ticket->assignee;

        if ($assignee === null) {
            return;
        }

        $this->send([$assignee], new TicketNotification(
            kind: 'assigned',
            ticketCode: $ticket->code,
            title: 'Tiket '.$ticket->code.' ditugaskan kepadamu',
            message: $ticket->title,
        ), $actor);
    }

    public function statusChanged(Ticket $ticket, User $actor): void
    {
        $this->send(
            $this->participants($ticket),
            new TicketNotification(
                kind: 'status',
                ticketCode: $ticket->code,
                title: 'Status '.$ticket->code.' menjadi '.$ticket->status->name,
                message: $ticket->title,
            ),
            $actor,
        );
    }

    public function commented(Ticket $ticket, User $author, bool $internal): void
    {
        $recipients = $internal
            ? $this->teamStaff($ticket)
            : $this->participants($ticket);

        $this->send($recipients, new TicketNotification(
            kind: $internal ? 'internal-note' : 'comment',
            ticketCode: $ticket->code,
            title: $internal ? 'Catatan internal pada '.$ticket->code : 'Komentar baru pada '.$ticket->code,
            message: $ticket->title,
            internal: $internal,
        ), $author);
    }

    public function approvalRequested(Ticket $ticket): void
    {
        $approver = $ticket->activeApproval()?->approver;

        if ($approver === null) {
            return;
        }

        $this->send([$approver], new TicketNotification(
            kind: 'approval-requested',
            ticketCode: $ticket->code,
            title: 'Pengajuan menunggu persetujuanmu',
            message: $ticket->code.' — '.$ticket->title,
        ));
    }

    public function approvalDecided(Ticket $ticket, bool $approved): void
    {
        $this->send([$ticket->requester], new TicketNotification(
            kind: 'approval-decided',
            ticketCode: $ticket->code,
            title: $approved ? 'Pengajuan '.$ticket->code.' disetujui' : 'Pengajuan '.$ticket->code.' ditolak',
            message: $ticket->title,
        ));
    }

    public function overdue(Ticket $ticket): void
    {
        $assignee = $ticket->assignee;
        $recipients = collect([$assignee, $assignee?->supervisor]);

        $this->send([$assignee], new TicketNotification(
            kind: 'overdue',
            ticketCode: $ticket->code,
            title: 'Tiket '.$ticket->code.' melewati tenggat',
            message: $ticket->title.' sudah lewat tenggat SLA.',
        ));

        $supervisor = $assignee?->supervisor;

        if ($supervisor !== null && $supervisor->id !== $assignee?->id) {
            $this->send([$recipients->last()], new TicketNotification(
                kind: 'overdue',
                ticketCode: $ticket->code,
                title: 'Tiket tim melewati tenggat',
                message: $ticket->title.' ditangani '.($assignee?->name ?? 'tim').' dan sudah lewat tenggat.',
            ));
        }
    }

    /**
     * @return Collection<int, User>
     */
    private function teamStaff(Ticket $ticket): Collection
    {
        if ($ticket->team_id === null) {
            return new Collection;
        }

        return User::query()
            ->where('team_id', $ticket->team_id)
            ->whereIn('role', [UserRole::Agent, UserRole::Admin])
            ->where('is_active', true)
            ->get();
    }

    /**
     * @return Collection<int, User>
     */
    private function participants(Ticket $ticket): Collection
    {
        return (new Collection([$ticket->requester, $ticket->assignee]))
            ->filter(fn (?User $user): bool => $user !== null && $user->is_active)
            ->unique('id')
            ->values();
    }

    /**
     * @param  Collection<int, User>|array<int, User|null>  $recipients
     */
    private function send(Collection|array $recipients, TicketNotification $notification, ?User $except = null): void
    {
        $users = (new Collection($recipients))
            ->filter(fn (?User $user): bool => $user instanceof User && $user->is_active)
            ->reject(fn (User $user): bool => $except !== null && $user->id === $except->id)
            ->unique('id')
            ->values();

        if ($users->isEmpty()) {
            return;
        }

        Notification::send($users, $notification);
    }
}
