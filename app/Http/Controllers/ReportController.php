<?php

namespace App\Http\Controllers;

use App\Models\Status;
use App\Models\Team;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    private const int PAGE_SIZE = 20;

    public function index(Request $request): Response
    {
        $filters = $this->filters($request);

        $tickets = $this->query($request->user(), $filters)
            ->paginate(self::PAGE_SIZE)
            ->withQueryString()
            ->through(fn (Ticket $ticket): array => $this->row($ticket));

        return Inertia::render('reports/index', [
            'tickets' => $tickets->items(),
            'filters' => $filters,
            'options' => [
                'types' => TicketType::query()->orderBy('name')->get()->map(fn (TicketType $type): array => [
                    'value' => (string) $type->id,
                    'label' => $type->name,
                ])->all(),
                'statuses' => Status::query()->orderBy('name')->distinct()->pluck('name')->all(),
                'teams' => Team::query()->orderBy('name')->get()->map(fn (Team $team): array => [
                    'value' => (string) $team->id,
                    'label' => $team->name,
                ])->all(),
            ],
            'pagination' => [
                'from' => $tickets->firstItem() ?? 0,
                'to' => $tickets->lastItem() ?? 0,
                'total' => $tickets->total(),
                'previousHref' => $tickets->previousPageUrl(),
                'nextHref' => $tickets->nextPageUrl(),
            ],
            'exportHref' => route('reports.export', array_filter($filters)),
        ]);
    }

    /**
     * Ekspor CSV memakai filter dan cakupan akses yang sama dengan laporan (RPT-02).
     */
    public function export(Request $request): StreamedResponse
    {
        $filters = $this->filters($request);
        $filename = 'laporan-tiket-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($request, $filters): void {
            $handle = fopen('php://output', 'w');

            if ($handle === false) {
                return;
            }

            fputcsv($handle, [
                'Kode', 'Judul', 'Jenis', 'Tim', 'Assignee', 'Requester',
                'Status', 'Prioritas', 'Dibuat', 'Tenggat', 'Selesai',
            ]);

            $this->query($request->user(), $filters)
                ->orderBy('tickets.id')
                ->chunk(200, function ($tickets) use ($handle): void {
                    foreach ($tickets as $ticket) {
                        fputcsv($handle, [
                            $ticket->code,
                            $ticket->title,
                            $ticket->type->name,
                            $ticket->team?->name,
                            $ticket->assignee?->name,
                            $ticket->requester->name,
                            $ticket->status->name,
                            $ticket->priority->label(),
                            $ticket->created_at?->toDateTimeString(),
                            $ticket->due_at?->toDateTimeString(),
                            $ticket->resolved_at?->toDateTimeString(),
                        ]);
                    }
                });

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * @param  array{type: string, status: string, team: string, from: string, to: string}  $filters
     * @return Builder<Ticket>
     */
    private function query(User $user, array $filters): Builder
    {
        $query = Ticket::query()
            ->visibleTo($user)
            ->with(['type', 'team', 'assignee', 'requester', 'status']);

        if (ctype_digit($filters['type'])) {
            $query->where('tickets.ticket_type_id', (int) $filters['type']);
        }

        if (ctype_digit($filters['team'])) {
            $query->where('tickets.team_id', (int) $filters['team']);
        }

        if ($filters['status'] !== '') {
            $status = $filters['status'];
            $query->whereHas('status', fn (Builder $scope) => $scope->where('name', $status));
        }

        if ($this->isDate($filters['from'])) {
            $query->whereDate('tickets.created_at', '>=', $filters['from']);
        }

        if ($this->isDate($filters['to'])) {
            $query->whereDate('tickets.created_at', '<=', $filters['to']);
        }

        return $query->latest('tickets.id');
    }

    private function isDate(string $value): bool
    {
        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1;
    }

    /**
     * @return array{type: string, status: string, team: string, from: string, to: string}
     */
    private function filters(Request $request): array
    {
        return [
            'type' => (string) $request->query('type', ''),
            'status' => (string) $request->query('status', ''),
            'team' => (string) $request->query('team', ''),
            'from' => (string) $request->query('from', ''),
            'to' => (string) $request->query('to', ''),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function row(Ticket $ticket): array
    {
        return [
            'code' => $ticket->code,
            'title' => $ticket->title,
            'type' => $ticket->type->name,
            'team' => $ticket->team?->name,
            'assignee' => $ticket->assignee?->name,
            'requester' => $ticket->requester->name,
            'status' => $ticket->status->name,
            'priority' => $ticket->priority->label(),
            'createdAt' => $ticket->created_at?->toIso8601String(),
            'resolvedAt' => $ticket->resolved_at?->toIso8601String(),
            'dueAt' => $ticket->due_at?->toIso8601String(),
        ];
    }
}
