<?php

namespace App\Http\Controllers;

use App\Actions\Assets\AssetOptions;
use App\Actions\Tickets\CreateTicket;
use App\Enums\TicketCommentType;
use App\Enums\TicketPriority;
use App\Http\Requests\Tickets\StoreTicketRequest;
use App\Http\Requests\Tickets\UpdateTicketRequest;
use App\Models\Asset;
use App\Models\Location;
use App\Models\Status;
use App\Models\Team;
use App\Models\Ticket;
use App\Models\TicketApproval;
use App\Models\TicketPurchaseItem;
use App\Models\TicketType;
use App\Models\TicketTypeField;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class TicketController extends Controller
{
    public function __construct(private readonly AssetOptions $assetOptions) {}

    private const int PAGE_SIZE = 3;

    private const string PRIORITY_ORDER = "CASE tickets.priority WHEN 'low' THEN 1 WHEN 'medium' THEN 2 WHEN 'high' THEN 3 WHEN 'critical' THEN 4 END";

    public function index(Request $request): Response
    {
        return $this->listing($request, 'all');
    }

    public function mine(Request $request): Response
    {
        return $this->listing($request, 'mine');
    }

    public function create(Request $request): Response
    {
        return Inertia::render('tickets/create', [
            'types' => $this->typeOptions(),
            'priorities' => $this->priorityOptions(),
            'locations' => $this->locationOptions(),
            'assets' => $this->assetOptions(),
            'preset' => [
                'assetId' => $request->filled('asset_id') ? (string) $request->integer('asset_id') : '',
                'locationId' => $request->filled('location_id') ? (string) $request->integer('location_id') : '',
            ],
        ]);
    }

    public function store(StoreTicketRequest $request, CreateTicket $createTicket): RedirectResponse
    {
        $type = TicketType::query()->findOrFail($request->integer('ticket_type_id'));

        $ticket = $createTicket->handle(
            $request->user(),
            $type,
            [
                'title' => $request->string('title')->value(),
                'description' => $request->string('description')->value(),
                'priority' => TicketPriority::from($request->string('priority')->value()),
                'due_at' => $request->date('due_at'),
                'data' => $this->ticketData($type, (array) $request->input('data', []), $request->integer('location_id')),
            ],
            array_values((array) $request->file('attachments', [])),
        );

        $this->syncPurchaseItems($ticket, $request->input('items', []));

        if ($request->filled('asset_id')) {
            $ticket->assets()->sync([$request->integer('asset_id')]);

            activity()
                ->performedOn($ticket)
                ->causedBy($request->user())
                ->withProperties(['asset' => Asset::query()->whereKey($request->integer('asset_id'))->value('code')])
                ->log('Aset terkait ditautkan');
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tiket '.$ticket->code.' dibuat.']);

        return to_route('tickets.show', $ticket->code);
    }

    public function show(Request $request, Ticket $ticket): Response
    {
        Gate::authorize('view', $ticket);

        $user = $request->user();
        $ticket->load([
            'type.fields', 'status', 'team', 'assignee', 'requester',
            'parent.status', 'parent.type',
            'children.status', 'children.type',
            'assets.category', 'assets.location.parent.parent',
            'purchaseItems', 'approvals.step.division', 'approvals.approver',
        ]);

        $canManage = Gate::allows('update', $ticket);
        $sla = $ticket->sla();

        return Inertia::render('tickets/show', [
            'ticket' => [
                'code' => $ticket->code,
                'title' => $ticket->title,
                'description' => $ticket->description,
                'type' => $ticket->type->name,
                'team' => $ticket->team?->name,
                'teamId' => $ticket->team_id,
                'assignee' => $ticket->assignee?->name,
                'assigneeId' => $ticket->assignee_id,
                'requester' => $ticket->requester->name,
                'status' => $ticket->status->name,
                'statusId' => $ticket->status_id,
                'priority' => $ticket->priority->label(),
                'sla' => $sla['label'],
                'slaLevel' => $sla['level'],
                'dueAt' => $ticket->due_at?->toIso8601String(),
                'createdAt' => $ticket->created_at?->toIso8601String(),
                'fields' => $ticket->fieldValues(),
                'comments' => $ticket->commentsVisibleTo($user)->map(fn ($comment): array => [
                    'id' => $comment->id,
                    'internal' => $comment->type === TicketCommentType::Internal,
                    'author' => $comment->user?->name,
                    'time' => $comment->created_at?->toIso8601String(),
                    'body' => $comment->body,
                ])->all(),
                'history' => $this->history($ticket, $user),
                'attachments' => $ticket->getMedia('attachments')->map(fn ($media): array => [
                    'id' => $media->id,
                    'name' => $media->file_name,
                    'size' => $media->human_readable_size,
                    'url' => route('tickets.attachments.download', ['ticket' => $ticket->code, 'media' => $media->id]),
                ])->all(),
                'parent' => $ticket->parent !== null && $ticket->parent->isVisibleTo($user)
                    ? $this->relatedRow($ticket->parent)
                    : null,
                'children' => $ticket->children
                    ->filter(fn (Ticket $child): bool => $child->isVisibleTo($user))
                    ->map(fn (Ticket $child): array => $this->relatedRow($child))
                    ->values()
                    ->all(),
                'statusOptions' => $ticket->nextStatuses()->map(fn (Status $status): array => [
                    'value' => (string) $status->id,
                    'label' => $status->name,
                ])->all(),
                'permissions' => [
                    'update' => $canManage,
                    'delete' => Gate::allows('delete', $ticket),
                    'assign' => Gate::allows('assign', $ticket),
                    'internalNote' => Gate::allows('addInternalNote', $ticket),
                    'link' => Gate::allows('link', $ticket),
                    'approve' => Gate::allows('approve', $ticket),
                    'convert' => Gate::allows('convert', $ticket),
                ],
                'assets' => $ticket->assets->map(fn (Asset $asset): array => [
                    'code' => $asset->code,
                    'name' => $asset->name,
                    'category' => $asset->category->name,
                    'location' => $asset->location?->path(),
                    'status' => $asset->status->label(),
                    'statusValue' => $asset->status->value,
                ])->all(),
                'assetOptions' => $canManage ? $this->assetOptions() : [],
                'approvals' => $this->approvalRows($ticket),
                'purchaseItems' => $ticket->purchaseItems->map(fn (TicketPurchaseItem $item): array => [
                    'id' => $item->id,
                    'name' => $item->name,
                    'quantity' => $item->quantity,
                    'unitPrice' => (float) $item->unit_price,
                    'total' => $item->total,
                    'vendor' => $item->vendor,
                    'notes' => $item->notes,
                    'assetCode' => $item->assets()->value('code'),
                ])->all(),
                'purchaseTotal' => (float) $ticket->purchaseItems->sum(fn (TicketPurchaseItem $item): float => $item->total),
                'convertOptions' => Gate::allows('convert', $ticket) ? [
                    'categories' => $this->assetOptions->categories(),
                    'locations' => $this->assetOptions->locations(),
                    'holders' => $this->assetOptions->holders(),
                ] : null,
                'location' => $this->ticketLocation($ticket),
                'teams' => $canManage ? $this->teamOptions() : [],
                'assignees' => $canManage ? $this->assigneeOptions() : [],
            ],
        ]);
    }

    public function edit(Ticket $ticket): Response
    {
        Gate::authorize('update', $ticket);

        $ticket->load(['type.fields', 'status', 'purchaseItems']);

        return Inertia::render('tickets/edit', [
            'ticket' => [
                'code' => $ticket->code,
                'title' => $ticket->title,
                'description' => $ticket->description,
                'type' => $ticket->type->name,
                'slug' => $ticket->type->slug,
                'status' => $ticket->status->name,
                'priority' => $ticket->priority->value,
                'dueAt' => $ticket->due_at?->format('Y-m-d\TH:i'),
                'data' => $ticket->data ?? [],
                'fields' => $this->fieldOptions($ticket->type),
                'items' => $ticket->purchaseItems->map(fn (TicketPurchaseItem $item): array => [
                    'name' => $item->name,
                    'quantity' => (string) $item->quantity,
                    'unit_price' => (string) $item->unit_price,
                    'vendor' => $item->vendor,
                    'notes' => $item->notes,
                ])->all(),
            ],
            'priorities' => $this->priorityOptions(),
        ]);
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket): RedirectResponse
    {
        $type = $ticket->type;
        $data = $this->ticketData($type, (array) $request->input('data', []));

        $ticket->fill([
            'title' => $request->string('title')->value(),
            'description' => $request->string('description')->value(),
            'priority' => TicketPriority::from($request->string('priority')->value()),
            'due_at' => $request->date('due_at'),
            'data' => $data === [] ? null : $data,
        ])->save();

        $this->syncPurchaseItems($ticket, $request->input('items', []));

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->log('Tiket diperbarui');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Perubahan tiket tersimpan.']);

        return back();
    }

    public function destroy(Request $request, Ticket $ticket): RedirectResponse
    {
        Gate::authorize('delete', $ticket);

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->log('Tiket dihapus');

        $ticket->clearMediaCollection('attachments');
        $ticket->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tiket dihapus.']);

        return to_route('tickets.index');
    }

    private function listing(Request $request, string $scope): Response
    {
        $user = $request->user();

        $filters = [
            'search' => trim((string) $request->query('search', '')),
            'status' => (string) $request->query('status', ''),
            'priority' => (string) $request->query('priority', ''),
            'team' => (string) $request->query('team', ''),
            'type' => (string) $request->query('type', ''),
        ];

        [$sort, $direction] = $this->sort($request);

        $query = Ticket::query()
            ->visibleTo($user)
            ->with(['type', 'team', 'assignee', 'status']);

        if ($scope === 'mine') {
            $query->where('requester_id', $user->id);
        }

        if ($filters['search'] !== '') {
            $search = $filters['search'];
            $query->where(function (Builder $query) use ($search): void {
                $query->where('tickets.code', 'like', '%'.$search.'%')
                    ->orWhere('tickets.title', 'like', '%'.$search.'%');
            });
        }

        if ($filters['status'] !== '') {
            $status = $filters['status'];
            $query->whereHas('status', fn (Builder $statusQuery) => $statusQuery->where('name', $status));
        }

        $priority = TicketPriority::tryFrom($filters['priority']);

        if ($priority !== null) {
            $query->where('tickets.priority', $priority->value);
        }

        if (ctype_digit($filters['team'])) {
            $query->where('tickets.team_id', (int) $filters['team']);
        }

        if (ctype_digit($filters['type'])) {
            $query->where('tickets.ticket_type_id', (int) $filters['type']);
        }

        match ($sort) {
            'status' => $query->orderBy(
                Status::query()->select('sort_order')->whereColumn('statuses.id', 'tickets.status_id'),
                $direction,
            ),
            'priority' => $query->orderByRaw($direction === 'asc' ? self::PRIORITY_ORDER.' asc' : self::PRIORITY_ORDER.' desc'),
            default => $query->orderBy('tickets.'.$sort, $direction),
        };

        $tickets = $query
            ->orderBy('tickets.id', $direction)
            ->paginate(self::PAGE_SIZE)
            ->withQueryString()
            ->through(fn (Ticket $ticket): array => $this->row($ticket));

        return Inertia::render('tickets/index', [
            'tickets' => $tickets->items(),
            'filters' => $filters,
            'scope' => $scope,
            'sort' => $sort,
            'direction' => $direction,
            'options' => [
                'statuses' => Status::query()->orderBy('name')->distinct()->pluck('name')->all(),
                'priorities' => $this->priorityOptions(),
                'teams' => $this->teamOptions(),
                'types' => TicketType::query()->orderBy('name')->get()->map(fn (TicketType $type): array => [
                    'value' => (string) $type->id,
                    'label' => $type->name,
                ])->all(),
            ],
            'pagination' => [
                'from' => $tickets->firstItem() ?? 0,
                'to' => $tickets->lastItem() ?? 0,
                'total' => $tickets->total(),
                'previousHref' => $tickets->previousPageUrl(),
                'nextHref' => $tickets->nextPageUrl(),
            ],
        ]);
    }

    /**
     * @return array{code: string, title: string, type: string, team: string|null, assignee: string|null, status: string, priority: string, sla: string, slaLevel: 'overdue'|'soon'|'calm'}
     */
    private function row(Ticket $ticket): array
    {
        $sla = $ticket->sla();

        return [
            'code' => $ticket->code,
            'title' => $ticket->title,
            'type' => $ticket->type->name,
            'team' => $ticket->team?->name,
            'assignee' => $ticket->assignee?->name,
            'status' => $ticket->status->name,
            'priority' => $ticket->priority->label(),
            'sla' => $sla['label'],
            'slaLevel' => $sla['level'],
        ];
    }

    /**
     * @return array{code: string, title: string, status: string, type: string}
     */
    private function relatedRow(Ticket $ticket): array
    {
        return [
            'code' => $ticket->code,
            'title' => $ticket->title,
            'status' => $ticket->status->name,
            'type' => $ticket->type->name,
        ];
    }

    /**
     * @return array<int, array{time: string, text: string, actor: string|null}>
     */
    private function history(Ticket $ticket, User $user): array
    {
        return Activity::query()
            ->forSubject($ticket)
            ->with('causer')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->filter(fn (Activity $activity): bool => $ticket->isStaffedBy($user)
                || ! (bool) ($activity->properties['internal'] ?? false))
            ->map(function (Activity $activity): array {
                $causer = $activity->causer;

                return [
                    'time' => $activity->created_at?->toIso8601String(),
                    'text' => (string) $activity->description,
                    'actor' => $causer instanceof User ? $causer->name : null,
                ];
            })
            ->all();
    }

    /**
     * @return array<int, array{id: int, name: string, fields: array<int, array<string, mixed>>}>
     */
    private function typeOptions(): array
    {
        return TicketType::query()
            ->where('is_active', true)
            ->with('fields')
            ->orderBy('name')
            ->get()
            ->map(fn (TicketType $type): array => [
                'id' => $type->id,
                'name' => $type->name,
                'slug' => $type->slug,
                'fields' => $this->fieldOptions($type),
            ])
            ->all();
    }

    /**
     * @return array<int, array{key: string, label: string, inputType: string, required: bool, options: array<int, string>}>
     */
    private function fieldOptions(TicketType $type): array
    {
        return $type->fields
            ->map(fn (TicketTypeField $field): array => [
                'key' => $field->key,
                'label' => $field->label,
                'inputType' => $field->input_type,
                'required' => $field->is_required,
                'options' => array_values(array_map(strval(...), $field->options ?? [])),
            ])
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function priorityOptions(): array
    {
        return array_map(fn (TicketPriority $priority): array => [
            'value' => $priority->value,
            'label' => $priority->label(),
        ], TicketPriority::cases());
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function teamOptions(): array
    {
        return Team::query()
            ->orderBy('name')
            ->get()
            ->map(fn (Team $team): array => ['value' => (string) $team->id, 'label' => $team->name])
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function assigneeOptions(): array
    {
        return User::query()
            ->where('is_active', true)
            ->whereIn('role', ['agent', 'admin'])
            ->orderBy('name')
            ->get()
            ->map(fn (User $user): array => ['value' => (string) $user->id, 'label' => $user->name])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function approvalRows(Ticket $ticket): array
    {
        $activeId = $ticket->activeApproval()?->id;

        return $ticket->approvals
            ->sortBy(fn (TicketApproval $approval): int => $approval->step->sequence)
            ->map(fn (TicketApproval $approval): array => [
                'id' => $approval->id,
                'sequence' => $approval->step->sequence,
                'division' => $approval->step->division?->name,
                'approver' => $approval->approver?->name,
                'status' => $approval->status->value,
                'note' => $approval->note,
                'decidedAt' => $approval->decided_at?->toIso8601String(),
                'active' => $approval->id === $activeId,
            ])
            ->values()
            ->all();
    }

    /**
     * Item Purchase: permintaan terbaru menggantikan baris sebelumnya (PUR-01).
     */
    private function syncPurchaseItems(Ticket $ticket, mixed $items): void
    {
        if (! is_array($items)) {
            return;
        }

        $ticket->purchaseItems()->delete();

        foreach ($items as $item) {
            if (! is_array($item) || trim((string) ($item['name'] ?? '')) === '') {
                continue;
            }

            $ticket->purchaseItems()->create([
                'name' => (string) $item['name'],
                'quantity' => max(1, (int) ($item['quantity'] ?? 1)),
                'unit_price' => max(0, (float) ($item['unit_price'] ?? 0)),
                'vendor' => ($item['vendor'] ?? null) === '' ? null : ($item['vendor'] ?? null),
                'notes' => ($item['notes'] ?? null) === '' ? null : ($item['notes'] ?? null),
            ]);
        }
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function locationOptions(): array
    {
        return Location::query()
            ->where('is_active', true)
            ->with('parent.parent')
            ->get()
            ->map(fn (Location $location): array => [
                'value' => (string) $location->id,
                'label' => $location->path(),
            ])
            ->sortBy('label')
            ->values()
            ->all();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function assetOptions(): array
    {
        return Asset::query()
            ->with(['category', 'location.parent.parent'])
            ->orderBy('code')
            ->get()
            ->map(fn (Asset $asset): array => [
                'value' => (string) $asset->id,
                'label' => $asset->code.' · '.$asset->name.($asset->location === null ? '' : ' · '.$asset->location->path()),
            ])
            ->all();
    }

    private function ticketLocation(Ticket $ticket): ?string
    {
        $locationId = $ticket->data['location_id'] ?? null;

        if (! is_numeric($locationId)) {
            return null;
        }

        return Location::query()->with('parent.parent')->find((int) $locationId)?->path();
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function ticketData(TicketType $type, array $data, int $locationId = 0): array
    {
        $values = [];

        foreach ($type->fields as $field) {
            $value = $data[$field->key] ?? null;

            if ($value === null || $value === '') {
                continue;
            }

            $values[$field->key] = $value;
        }

        if ($locationId > 0) {
            $values['location_id'] = $locationId;
        }

        return $values;
    }

    /**
     * @return array{0: string, 1: 'asc'|'desc'}
     */
    private function sort(Request $request): array
    {
        $allowed = ['code', 'title', 'status', 'priority', 'due_at', 'created_at'];
        $sort = (string) $request->query('sort', 'created_at');
        $direction = strtolower((string) $request->query('direction', 'desc')) === 'asc' ? 'asc' : 'desc';

        return [in_array($sort, $allowed, true) ? $sort : 'created_at', $direction];
    }
}
