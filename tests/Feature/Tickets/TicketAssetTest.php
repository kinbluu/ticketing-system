<?php

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\Location;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class]);
});

function saranaPayload(TicketType $type, Location $location, ?Asset $asset = null): array
{
    return array_filter([
        'ticket_type_id' => $type->id,
        'title' => 'AC ruang rapat tidak dingin',
        'description' => 'AC menyala tetapi tidak mendinginkan ruangan.',
        'priority' => 'medium',
        'location_id' => $location->id,
        'asset_id' => $asset?->id,
        'data' => ['condition' => 'Rusak berat'],
    ], fn (mixed $value): bool => $value !== null);
}

test('a sarana ticket stores its location and linked asset', function () {
    $requester = User::factory()->requester()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $location = Location::factory()->create(['name' => 'Ruang 201']);
    $asset = Asset::factory()->create(['location_id' => $location->id]);

    $this->actingAs($requester)
        ->post(route('tickets.store'), saranaPayload($sarana, $location, $asset))
        ->assertRedirect();

    $ticket = Ticket::query()->firstOrFail();

    expect($ticket->data['location_id'])->toBe($location->id)
        ->and($ticket->assets()->pluck('assets.id')->all())->toBe([$asset->id]);

    $this->assertDatabaseHas('activity_log', ['description' => 'Aset terkait ditautkan']);
});

test('the sarana form requires a location', function () {
    $requester = User::factory()->requester()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $location = Location::factory()->create();

    $payload = saranaPayload($sarana, $location);
    unset($payload['location_id']);

    $this->actingAs($requester)
        ->post(route('tickets.store'), $payload)
        ->assertSessionHasErrors('location_id');

    expect(Ticket::query()->count())->toBe(0);
});

test('the ticket detail lists the linked assets and the location', function () {
    $admin = User::factory()->admin()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $location = Location::factory()->create(['name' => 'Ruang Rapat']);
    $asset = Asset::factory()->create(['name' => 'AC Split', 'code' => 'AST-0700']);

    $ticket = Ticket::factory()->for($sarana, 'type')->create([
        'requester_id' => $admin->id,
        'data' => ['location_id' => $location->id],
    ]);
    $ticket->assets()->attach($asset->id);

    $this->actingAs($admin)
        ->get(route('tickets.show', $ticket->code))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('ticket.location', 'Ruang Rapat')
            ->has('ticket.assets', 1)
            ->where('ticket.assets.0.code', 'AST-0700')
            ->where('ticket.assets.0.status', 'Aktif')
            ->has('ticket.assetOptions', 1)
        );
});

test('staff link and unlink an asset from the ticket detail', function () {
    $admin = User::factory()->admin()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $asset = Asset::factory()->create();

    $ticket = Ticket::factory()->for($sarana, 'type')->create(['requester_id' => $admin->id]);

    $this->actingAs($admin)
        ->post(route('tickets.assets.store', $ticket->code), ['asset_id' => $asset->id])
        ->assertRedirect();

    expect($ticket->assets()->count())->toBe(1);

    $this->actingAs($admin)
        ->delete(route('tickets.assets.destroy', ['ticket' => $ticket->code, 'asset' => $asset->code]))
        ->assertRedirect();

    expect($ticket->assets()->count())->toBe(0);
});

test('a requester may not link assets', function () {
    $requester = User::factory()->requester()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $asset = Asset::factory()->create();

    $ticket = Ticket::factory()->for($sarana, 'type')->create(['requester_id' => $requester->id]);

    $this->actingAs($requester)
        ->post(route('tickets.assets.store', $ticket->code), ['asset_id' => $asset->id])
        ->assertForbidden();

    expect($ticket->assets()->count())->toBe(0);
});

test('the sarana flow moves the linked asset status and writes its history', function () {
    $admin = User::factory()->admin()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $asset = Asset::factory()->create(['status' => AssetStatus::Active]);

    $ticket = Ticket::factory()->for($sarana, 'type')->create([
        'requester_id' => $admin->id,
        'status_id' => $sarana->statuses()->where('name', 'Diverifikasi')->firstOrFail()->id,
    ]);
    $ticket->assets()->attach($asset->id);

    $working = $sarana->statuses()->where('name', 'Dikerjakan')->firstOrFail();

    $this->actingAs($admin)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $working->id])
        ->assertRedirect();

    $asset->refresh();

    expect($asset->status)->toBe(AssetStatus::InRepair);

    $history = $asset->histories()->first();
    expect($history->from_status)->toBe(AssetStatus::Active)
        ->and($history->to_status)->toBe(AssetStatus::InRepair)
        ->and($history->ticket_id)->toBe($ticket->id)
        ->and($history->user_id)->toBe($admin->id);

    $done = $sarana->statuses()->where('name', 'Selesai')->firstOrFail();

    $this->actingAs($admin)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $done->id])
        ->assertRedirect();

    expect($asset->refresh()->status)->toBe(AssetStatus::Active)
        ->and($asset->histories()->count())->toBe(2);

    $this->assertDatabaseHas('activity_log', [
        'description' => 'Status aset berubah dari Dalam Perbaikan ke Aktif',
    ]);
});

test('a transition without an asset status leaves the asset untouched', function () {
    $admin = User::factory()->admin()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $asset = Asset::factory()->create(['status' => AssetStatus::Active]);

    $ticket = Ticket::factory()->for($bug, 'type')->create([
        'requester_id' => $admin->id,
        'status_id' => $bug->statuses()->where('name', 'Open')->firstOrFail()->id,
    ]);
    $ticket->assets()->attach($asset->id);

    $progress = $bug->statuses()->where('name', 'In Progress')->firstOrFail();

    $this->actingAs($admin)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $progress->id])
        ->assertRedirect();

    expect($asset->refresh()->status)->toBe(AssetStatus::Active)
        ->and($asset->histories()->count())->toBe(0);
});

test('the asset detail lists the tickets that link it', function () {
    $admin = User::factory()->admin()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $asset = Asset::factory()->create();

    $ticket = Ticket::factory()->for($sarana, 'type')->create([
        'requester_id' => $admin->id,
        'title' => 'Lampu koridor mati',
    ]);
    $ticket->assets()->attach($asset->id);

    $this->actingAs($admin)
        ->get(route('assets.show', $asset->code))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('asset.tickets', 1)
            ->where('asset.tickets.0.code', $ticket->code)
        );
});
