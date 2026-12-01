<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Ticket $ticket): bool
    {
        return $ticket->isVisibleTo($user);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user);
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user);
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user);
    }

    public function transition(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user);
    }

    public function link(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user);
    }

    public function approve(User $user, Ticket $ticket): bool
    {
        return $ticket->activeApproval()?->approver_id === $user->id;
    }

    /**
     * Konversi item Purchase hanya setelah tiket mencapai status tertutup
     * (`Diterima` pada alur Purchase).
     */
    public function convert(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user) && $ticket->status->is_closed;
    }

    public function addInternalNote(User $user, Ticket $ticket): bool
    {
        return $ticket->isStaffedBy($user);
    }

    public function attach(User $user, Ticket $ticket): bool
    {
        return $ticket->isVisibleTo($user);
    }
}
