<?php

namespace App\Http\Controllers;

use App\Actions\Assets\AssetOptions;
use App\Actions\Assets\RecordAssetHistory;
use App\Enums\AssetStatus;
use App\Http\Requests\Assets\AssetRequest;
use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\AssetHistory;
use App\Models\Division;
use App\Models\Location;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AssetController extends Controller
{
    public function __construct(private readonly AssetOptions $assetOptions) {}

    private const int PAGE_SIZE = 10;

    private const array SORTABLE = ['code', 'name', 'status', 'purchased_at', 'created_at'];

    /**
     * Atribut yang dicatat sebagai riwayat saat nilainya berubah.
     *
     * @var array<string, string>
     */
    private const array TRACKED = [
        'name' => 'Nama',
        'asset_category_id' => 'Kategori',
        'location_id' => 'Lokasi',
        'holder_user_id' => 'Pemegang',
        'holder_division_id' => 'Divisi pemegang',
        'notes' => 'Catatan',
    ];

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Asset::class);

        $filters = [
            'search' => trim((string) $request->query('search', '')),
            'status' => (string) $request->query('status', ''),
            'category' => (string) $request->query('category', ''),
            'location' => (string) $request->query('location', ''),
        ];

        $sort = (string) $request->query('sort', 'code');
        $sort = in_array($sort, self::SORTABLE, true) ? $sort : 'code';
        $direction = $request->query('direction') === 'desc' ? 'desc' : 'asc';

        $query = Asset::query()->with(['category', 'location.parent.parent', 'holderUser', 'holderDivision']);

        if ($filters['search'] !== '') {
            $search = $filters['search'];
            $query->where(function (Builder $scope) use ($search): void {
                $scope->where('assets.code', 'like', '%'.$search.'%')
                    ->orWhere('assets.name', 'like', '%'.$search.'%')
                    ->orWhere('assets.serial_number', 'like', '%'.$search.'%');
            });
        }

        $status = AssetStatus::tryFrom($filters['status']);

        if ($status !== null) {
            $query->where('assets.status', $status->value);
        }

        if (ctype_digit($filters['category'])) {
            $query->where('assets.asset_category_id', (int) $filters['category']);
        }

        if (ctype_digit($filters['location'])) {
            $query->where('assets.location_id', (int) $filters['location']);
        }

        $assets = $query
            ->orderBy('assets.'.$sort, $direction)
            ->orderBy('assets.id')
            ->paginate(self::PAGE_SIZE)
            ->withQueryString()
            ->through(fn (Asset $asset): array => $this->row($asset));

        return Inertia::render('assets/index', [
            'assets' => $assets->items(),
            'filters' => $filters,
            'sort' => $sort,
            'direction' => $direction,
            'options' => [
                'statuses' => array_map(
                    fn (AssetStatus $case): array => ['value' => $case->value, 'label' => $case->label()],
                    AssetStatus::cases(),
                ),
                'categories' => $this->categoryOptions(),
                'locations' => $this->locationOptions(),
            ],
            'pagination' => [
                'from' => $assets->firstItem() ?? 0,
                'to' => $assets->lastItem() ?? 0,
                'total' => $assets->total(),
                'previousHref' => $assets->previousPageUrl(),
                'nextHref' => $assets->nextPageUrl(),
            ],
            'permissions' => [
                'manage' => Gate::allows('create', Asset::class),
            ],
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Asset::class);

        return Inertia::render('assets/create', [
            'options' => $this->formOptions(),
        ]);
    }

    public function store(AssetRequest $request, RecordAssetHistory $recordHistory): RedirectResponse
    {
        $asset = Asset::query()->create($this->attributes($request));

        if ($request->hasFile('photo')) {
            $asset->addMediaFromRequest('photo')->toMediaCollection('photos');
        }

        $recordHistory->handle($asset, $request->user());

        activity()
            ->performedOn($asset)
            ->causedBy($request->user())
            ->log('Aset dibuat');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Aset '.$asset->code.' dibuat.']);

        return to_route('assets.show', $asset->code);
    }

    public function show(Request $request, Asset $asset): Response
    {
        Gate::authorize('view', $asset);

        $user = $request->user();
        $asset->load(['category', 'location.parent.parent', 'holderUser', 'holderDivision', 'purchaseItem.ticket']);

        return Inertia::render('assets/show', [
            'asset' => [
                ...$this->row($asset),
                'serialNumber' => $asset->serial_number,
                'vendor' => $asset->vendor,
                'purchasePrice' => $asset->purchase_price === null ? null : (float) $asset->purchase_price,
                'warrantyUntil' => $asset->warranty_until?->toDateString(),
                'notes' => $asset->notes,
                'photoUrl' => $asset->photoUrl(),
                'sourceTicket' => $asset->purchaseItem?->ticket === null ? null : [
                    'code' => $asset->purchaseItem->ticket->code,
                    'title' => $asset->purchaseItem->ticket->title,
                ],
                'histories' => $this->histories($asset),
                'tickets' => $asset->tickets()
                    ->visibleTo($user)
                    ->with(['type', 'status'])
                    ->orderByDesc('tickets.id')
                    ->get()
                    ->map(fn (Ticket $ticket): array => [
                        'code' => $ticket->code,
                        'title' => $ticket->title,
                        'type' => $ticket->type->name,
                        'status' => $ticket->status->name,
                    ])
                    ->all(),
            ],
            'permissions' => [
                'update' => Gate::allows('update', $asset),
                'delete' => Gate::allows('delete', $asset),
                'manageCatalog' => Gate::allows('create', AssetCategory::class),
            ],
        ]);
    }

    public function qr(Asset $asset): Response
    {
        Gate::authorize('view', $asset);

        $asset->load('location.parent.parent');

        return Inertia::render('assets/qr', [
            'asset' => [
                'code' => $asset->code,
                'name' => $asset->name,
                'location' => $asset->location?->path(),
            ],
        ]);
    }

    public function scan(): Response
    {
        Gate::authorize('viewAny', Asset::class);

        return Inertia::render('assets/scan');
    }

    public function edit(Asset $asset): Response
    {
        Gate::authorize('update', $asset);

        return Inertia::render('assets/edit', [
            'asset' => [
                ...$this->row($asset),
                'serialNumber' => $asset->serial_number,
                'vendor' => $asset->vendor,
                'purchasePrice' => $asset->purchase_price === null ? null : (float) $asset->purchase_price,
                'warrantyUntil' => $asset->warranty_until?->toDateString(),
                'notes' => $asset->notes,
                'photoUrl' => $asset->photoUrl(),
                'categoryId' => $asset->asset_category_id,
                'locationId' => $asset->location_id,
                'holderUserId' => $asset->holder_user_id,
                'holderDivisionId' => $asset->holder_division_id,
                'purchasedAt' => $asset->purchased_at?->toDateString(),
            ],
            'options' => $this->formOptions(),
        ]);
    }

    public function update(AssetRequest $request, Asset $asset, RecordAssetHistory $recordHistory): RedirectResponse
    {
        $attributes = $this->attributes($request);
        $changes = $this->changes($asset, $attributes);
        $fromStatus = $asset->status;

        $asset->fill($attributes)->save();

        if ($request->hasFile('photo')) {
            $asset->clearMediaCollection('photos');
            $asset->addMediaFromRequest('photo')->toMediaCollection('photos');
        }

        if ($fromStatus !== $asset->status || $changes !== []) {
            $recordHistory->handle(
                $asset,
                $request->user(),
                $changes,
                null,
                $fromStatus === $asset->status ? null : $fromStatus,
                $fromStatus === $asset->status ? null : $asset->status,
            );
        }

        activity()
            ->performedOn($asset)
            ->causedBy($request->user())
            ->withProperties(['changes' => $changes])
            ->log('Aset diperbarui');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Perubahan aset tersimpan.']);

        return to_route('assets.show', $asset->code);
    }

    public function destroy(Request $request, Asset $asset): RedirectResponse
    {
        Gate::authorize('delete', $asset);

        activity()
            ->performedOn($asset)
            ->causedBy($request->user())
            ->log('Aset dihapus');

        $asset->clearMediaCollection('photos');
        $asset->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Aset dihapus.']);

        return to_route('assets.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function attributes(AssetRequest $request): array
    {
        return [
            'code' => strtoupper($request->string('code')->value()),
            'name' => $request->string('name')->value(),
            'asset_category_id' => $request->integer('asset_category_id'),
            'location_id' => $request->filled('location_id') ? $request->integer('location_id') : null,
            'holder_user_id' => $request->filled('holder_user_id') ? $request->integer('holder_user_id') : null,
            'holder_division_id' => $request->filled('holder_division_id') ? $request->integer('holder_division_id') : null,
            'status' => AssetStatus::from($request->string('status')->value()),
            'purchased_at' => $request->date('purchased_at'),
            'purchase_price' => $request->filled('purchase_price') ? $request->float('purchase_price') : null,
            'vendor' => $request->filled('vendor') ? $request->string('vendor')->value() : null,
            'serial_number' => $request->filled('serial_number') ? $request->string('serial_number')->value() : null,
            'warranty_until' => $request->date('warranty_until'),
            'notes' => $request->filled('notes') ? $request->string('notes')->value() : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return array<string, array{from: string|null, to: string|null}>
     */
    private function changes(Asset $asset, array $attributes): array
    {
        $changes = [];

        foreach (self::TRACKED as $field => $label) {
            $before = $this->display($asset, $field);
            $after = $this->display(new Asset([...$asset->getAttributes(), $field => $attributes[$field]]), $field);

            if ($before !== $after) {
                $changes[$label] = ['from' => $before, 'to' => $after];
            }
        }

        return $changes;
    }

    private function display(Asset $asset, string $field): ?string
    {
        return match ($field) {
            'asset_category_id' => AssetCategory::query()->find($asset->asset_category_id)?->name,
            'location_id' => $asset->location_id === null
                ? null
                : Location::query()->with('parent.parent')->find($asset->location_id)?->path(),
            'holder_user_id' => $asset->holder_user_id === null
                ? null
                : User::query()->find($asset->holder_user_id)?->name,
            'holder_division_id' => $asset->holder_division_id === null
                ? null
                : Division::query()->find($asset->holder_division_id)?->name,
            default => $asset->getAttribute($field) === null ? null : (string) $asset->getAttribute($field),
        };
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function histories(Asset $asset): array
    {
        return $asset->histories()
            ->with('user')
            ->limit(30)
            ->get()
            ->map(fn (AssetHistory $history): array => [
                'id' => $history->id,
                'time' => $history->created_at?->toIso8601String(),
                'actor' => $history->user?->name,
                'ticket' => $history->ticket_id === null ? null : Ticket::query()->whereKey($history->ticket_id)->value('code'),
                'text' => $this->historyText($history),
            ])
            ->all();
    }

    private function historyText(AssetHistory $history): string
    {
        if ($history->from_status !== null || $history->to_status !== null) {
            $from = $history->from_status?->label() ?? 'Baru';
            $to = $history->to_status?->label() ?? '-';

            return 'Status: '.$from.' → '.$to;
        }

        $changes = $history->changes ?? [];

        if ($changes === []) {
            return 'Aset dicatat';
        }

        $parts = [];

        foreach ($changes as $label => $change) {
            $parts[] = $label.': '.($change['from'] ?? '-').' → '.($change['to'] ?? '-');
        }

        return implode(', ', $parts);
    }

    /**
     * @return array<string, mixed>
     */
    private function row(Asset $asset): array
    {
        return [
            'id' => $asset->id,
            'code' => $asset->code,
            'name' => $asset->name,
            'locationId' => $asset->location_id,
            'category' => $asset->category->name,
            'location' => $asset->location?->path(),
            'holder' => $asset->holderUser()->value('name') ?? $asset->holderDivision()->value('name'),
            'status' => $asset->status->label(),
            'statusValue' => $asset->status->value,
            'purchasedAt' => $asset->purchased_at?->toDateString(),
        ];
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function categoryOptions(): array
    {
        return $this->assetOptions->categories();
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function locationOptions(): array
    {
        return $this->assetOptions->locations();
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'categories' => $this->assetOptions->categories(),
            'locations' => $this->assetOptions->locations(),
            'holders' => $this->assetOptions->holders(),
            'divisions' => $this->assetOptions->divisions(),
            'statuses' => $this->assetOptions->statuses(),
        ];
    }
}
