<?php

namespace App\Console\Commands;

use App\Models\Ticket;
use App\Notifications\TicketNotifier;
use Illuminate\Console\Command;

class CheckOverdueTickets extends Command
{
    protected $signature = 'tickets:check-overdue';

    protected $description = 'Kirim notifikasi tiket yang melewati tenggat SLA';

    public function handle(TicketNotifier $notifier): int
    {
        $sent = 0;

        Ticket::query()
            ->with(['assignee.supervisor', 'status'])
            ->whereNotNull('due_at')
            ->whereNull('sla_notified_at')
            ->where('due_at', '<', now())
            ->whereHas('status', fn ($query) => $query->where('is_closed', false))
            ->chunkById(100, function ($tickets) use ($notifier, &$sent): void {
                foreach ($tickets as $ticket) {
                    $notifier->overdue($ticket);

                    $ticket->forceFill(['sla_notified_at' => now()])->save();

                    $sent++;
                }
            });

        $this->info($sent.' tiket melewati tenggat diberitahukan.');

        return self::SUCCESS;
    }
}
