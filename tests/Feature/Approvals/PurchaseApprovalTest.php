<?php

use App\Enums\AssetStatus;
use App\Enums\TicketApprovalStatus;
use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Division;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class]);

    $this->purchase = TicketType::query()->where('slug', 'purchase')->firstOrFail();

    $this->supervisor = User::factory()->approver()->create(['name' => 'Kadiv TI']);
    $this->generalAffair = User::factory()->approver()->create(['name' => 'GA']);
    $this->finance = User::factory()->approver()->create(['name' => 'Finance']);

    Division::query()->where('name', 'Umum')->firstOrFail()->forceFill(['head_id' => $this->generalAffair->id])->save();
    Division::query()->where('name', 'Keuangan')->firstOrFail()->forceFill(['head_id' => $this->finance->id])->save();

    $division = Division::query()->where('name', 'Teknologi Informasi')->firstOrFail();

    $this->requester = User::factory()->requester()->create([
        'division_id' => $division->id,
        'supervisor_id' => $this->supervisor->id,
    ]);
});

function purchasePayload(TicketType $type, array $items = [], array $overrides = []): array
{
    return [
        'ticket_type_id' => $type->id,
        'title' => 'Beli monitor tambahan',
        'description' => 'Dua monitor untuk tim desain.',
        'priority' => 'medium',
        'data' => ['reason' => 'Tim desain butuh layar tambahan'],
        'items' => $items,
        ...$overrides,
    ];
}

function createPurchase(string $items = 'approve'): Ticket
{
    return Ticket::query()->firstOrFail();
}

test('a purchase ticket enters approval with a linear chain of approvers', function () {
    $this->actingAs($this->requester)
        ->post(route('tickets.store'), purchasePayload($this->purchase))
        ->assertRedirect();

    $ticket = Ticket::query()->firstOrFail();

    expect($ticket->status->name)->toBe('Approval')
        ->and($ticket->approvals()->count())->toBe(3);

    $approvals = $ticket->approvals()->with('step')->get()->sortBy(fn ($approval) => $approval->step->sequence)->values();

    expect($approvals[0]->approver_id)->toBe($this->supervisor->id)
        ->and($approvals[1]->approver_id)->toBe($this->generalAffair->id)
        ->and($approvals[2]->approver_id)->toBe($this->finance->id)
        ->and($approvals[0]->status)->toBe(TicketApprovalStatus::Pending);

    expect($ticket->activeApproval()?->approver_id)->toBe($this->supervisor->id);
});

test('only the approver of the active step may decide', function () {
    $this->actingAs($this->requester)->post(route('tickets.store'), purchasePayload($this->purchase));
    $ticket = Ticket::query()->firstOrFail();

    $this->actingAs($this->generalAffair)
        ->post(route('tickets.approval.update', $ticket->code), ['decision' => 'approve'])
        ->assertForbidden();

    $this->actingAs($this->requester)
        ->post(route('tickets.approval.update', $ticket->code), ['decision' => 'approve'])
        ->assertForbidden();

    $this->actingAs($this->supervisor)
        ->post(route('tickets.approval.update', $ticket->code), ['decision' => 'approve'])
        ->assertRedirect();

    expect($ticket->refresh()->activeApproval()?->approver_id)->toBe($this->generalAffair->id);
});

test('a rejection requires a note, stops the chain, and closes the ticket', function () {
    $this->actingAs($this->requester)->post(route('tickets.store'), purchasePayload($this->purchase));
    $ticket = Ticket::query()->firstOrFail();

    $this->actingAs($this->supervisor)
        ->post(route('tickets.approval.update', $ticket->code), ['decision' => 'reject'])
        ->assertSessionHasErrors('note');

    $this->actingAs($this->supervisor)
        ->post(route('tickets.approval.update', $ticket->code), [
            'decision' => 'reject',
            'note' => 'Anggaran bulan ini habis.',
        ])
        ->assertRedirect();

    $ticket->refresh();

    expect($ticket->status->name)->toBe('Ditolak')
        ->and($ticket->activeApproval())->toBeNull()
        ->and($ticket->approvals()->where('status', TicketApprovalStatus::Approved)->count())->toBe(0);

    $this->assertDatabaseHas('activity_log', ['description' => 'Langkah approval ditolak']);
});

test('the ticket moves to purchasing only after every step is approved', function () {
    $this->actingAs($this->requester)->post(route('tickets.store'), purchasePayload($this->purchase));
    $ticket = Ticket::query()->firstOrFail();

    foreach ([$this->supervisor, $this->generalAffair] as $approver) {
        $this->actingAs($approver)
            ->post(route('tickets.approval.update', $ticket->code), ['decision' => 'approve']);

        expect($ticket->refresh()->status->name)->toBe('Approval');
    }

    $this->actingAs($this->finance)
        ->post(route('tickets.approval.update', $ticket->code), ['decision' => 'approve']);

    expect($ticket->refresh()->status->name)->toBe('Pembelian');
});

test('purchase items are stored with quantity, price, vendor, and a computed total', function () {
    $this->actingAs($this->requester)->post(route('tickets.store'), purchasePayload($this->purchase, [
        ['name' => 'Monitor 27 inci', 'quantity' => 2, 'unit_price' => 2500000, 'vendor' => 'PT Layar'],
        ['name' => 'Kabel HDMI', 'quantity' => 3, 'unit_price' => 150000, 'vendor' => 'PT Layar'],
    ]));

    $ticket = Ticket::query()->firstOrFail();

    expect($ticket->purchaseItems()->count())->toBe(2)
        ->and((float) $ticket->purchaseItems->sum(fn ($item): float => $item->total))->toBe(5450000.0);

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('tickets.show', $ticket->code))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('ticket.purchaseItems', 2)
            ->where('ticket.purchaseTotal', 5450000)
            ->has('ticket.approvals', 3)
        );

    $this->actingAs(User::factory()->admin()->create())
        ->patch(route('tickets.update', $ticket->code), [
            ...purchasePayload($this->purchase, [
                ['name' => 'Monitor 27 inci', 'quantity' => 1, 'unit_price' => 2500000],
            ]),
            'data' => ['reason' => 'Revisi jumlah'],
        ])
        ->assertRedirect();

    expect($ticket->refresh()->purchaseItems()->count())->toBe(1)
        ->and((float) $ticket->purchaseItems->first()->total)->toBe(2500000.0);
});

test('a purchase item becomes an asset only after the ticket is received', function () {
    $this->actingAs($this->requester)->post(route('tickets.store'), purchasePayload($this->purchase, [
        ['name' => 'Monitor 27 inci', 'quantity' => 2, 'unit_price' => 2500000, 'vendor' => 'PT Layar'],
    ]));

    $ticket = Ticket::query()->firstOrFail();
    $item = $ticket->purchaseItems()->firstOrFail();
    $category = AssetCategory::factory()->create();
    $admin = User::factory()->admin()->create();

    $payload = [
        'code' => 'AST-5000',
        'asset_category_id' => $category->id,
    ];

    $this->actingAs($admin)
        ->post(route('tickets.items.convert', ['ticket' => $ticket->code, 'item' => $item->id]), $payload)
        ->assertForbidden();

    $received = $this->purchase->statuses()->where('name', 'Diterima')->firstOrFail();

    $ticket->forceFill([
        'status_id' => $received->id,
        'resolved_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->post(route('tickets.items.convert', ['ticket' => $ticket->code, 'item' => $item->id]), $payload)
        ->assertRedirect();

    $asset = Asset::query()->where('code', 'AST-5000')->firstOrFail();

    expect($asset->name)->toBe('Monitor 27 inci')
        ->and($asset->status)->toBe(AssetStatus::Active)
        ->and($asset->ticket_purchase_item_id)->toBe($item->id)
        ->and((float) $asset->purchase_price)->toBe(2500000.0)
        ->and($asset->histories()->count())->toBe(1);
});

test('a purchase ticket without approval steps keeps its initial status', function () {
    $this->purchase->approvalSteps()->delete();

    $this->actingAs($this->requester)->post(route('tickets.store'), purchasePayload($this->purchase));

    $ticket = Ticket::query()->firstOrFail();

    expect($ticket->status->name)->toBe('Approval')
        ->and($ticket->approvals()->count())->toBe(0)
        ->and($ticket->activeApproval())->toBeNull();
});
