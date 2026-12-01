<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Ringkasan agregat sesuai cakupan akses pengguna (RPT-01).
     */
    public function index(Request $request): Response
    {
        $tickets = Ticket::query()
            ->visibleTo($request->user())
            ->with(['status:id,name,is_closed', 'type:id,name', 'assignee:id,name'])
            ->get(['id', 'status_id', 'ticket_type_id', 'assignee_id', 'priority', 'created_at', 'resolved_at', 'due_at']);

        $open = $tickets->filter(fn (Ticket $ticket): bool => ! $ticket->status->is_closed);
        $overdue = $open->filter(fn (Ticket $ticket): bool => $ticket->due_at !== null && $ticket->due_at->isPast());
        $resolved = $tickets->filter(fn (Ticket $ticket): bool => $ticket->resolved_at !== null);

        return Inertia::render('dashboard', [
            'stats' => [
                'total' => $tickets->count(),
                'open' => $open->count(),
                'overdue' => $overdue->count(),
                'resolved' => $resolved->count(),
                'averageResolutionHours' => $this->averageResolutionHours($resolved),
            ],
            'byStatus' => $this->countBy($tickets, fn (Ticket $ticket): string => $ticket->status->name),
            'byType' => $this->countBy($tickets, fn (Ticket $ticket): string => $ticket->type->name),
            'byPriority' => $this->countBy($tickets->sortBy(fn (Ticket $ticket): int => $ticket->priority->weight()), fn (Ticket $ticket): string => $ticket->priority->label()),
            'workload' => $this->workload($open),
            'trend' => $this->trend($tickets),
        ]);
    }

    /**
     * @param  Collection<int, Ticket>  $resolved
     */
    private function averageResolutionHours(Collection $resolved): ?float
    {
        if ($resolved->isEmpty()) {
            return null;
        }

        $totalHours = $resolved->sum(
            fn (Ticket $ticket): float => $ticket->created_at->diffInMinutes($ticket->resolved_at) / 60,
        );

        return round($totalHours / $resolved->count(), 1);
    }

    /**
     * @param  Collection<int, Ticket>  $tickets
     * @param  callable(Ticket): string  $label
     * @return array<int, array{label: string, total: int}>
     */
    private function countBy(Collection $tickets, callable $label): array
    {
        return $tickets
            ->groupBy($label)
            ->map(fn (Collection $group, string $name): array => ['label' => $name, 'total' => $group->count()])
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, Ticket>  $open
     * @return array<int, array{name: string, total: int}>
     */
    private function workload(Collection $open): array
    {
        return $open
            ->groupBy(fn (Ticket $ticket): string => $ticket->assignee_id === null
                ? 'Belum ditugaskan'
                : (string) $ticket->assignee->name)
            ->map(fn (Collection $group, string $name): array => ['name' => $name, 'total' => $group->count()])
            ->sortByDesc('total')
            ->values()
            ->all();
    }

    /**
     * Tiket masuk dan selesai per hari selama tujuh hari terakhir.
     *
     * @param  Collection<int, Ticket>  $tickets
     * @return array<int, array{day: string, state: string, total: int}>
     */
    private function trend(Collection $tickets): array
    {
        $days = collect(range(6, 0))->map(fn (int $offset) => now()->subDays($offset)->startOfDay());

        $rows = [];

        foreach ($days as $day) {
            $end = $day->copy()->endOfDay();
            $label = $day->format('d/m');

            $rows[] = [
                'day' => $label,
                'state' => 'Masuk',
                'total' => $tickets->filter(fn (Ticket $ticket): bool => $ticket->created_at->betweenIncluded($day, $end))->count(),
            ];

            $rows[] = [
                'day' => $label,
                'state' => 'Selesai',
                'total' => $tickets->filter(fn (Ticket $ticket): bool => $ticket->resolved_at !== null && $ticket->resolved_at->betweenIncluded($day, $end))->count(),
            ];
        }

        return $rows;
    }
}
