<?php

use App\Enums\TicketPriority;
use App\Models\Location;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class]);
});

function bugPayload(TicketType $type): array
{
    return [
        'ticket_type_id' => $type->id,
        'title' => 'Portal gudang gagal masuk',
        'description' => 'Setelah memasukkan kata sandi, halaman kembali ke form masuk.',
        'priority' => 'high',
        'data' => [
            'severity' => 'Tinggi',
            'steps' => 'Buka portal, masukkan kata sandi, tekan Masuk.',
            'environment' => 'Chrome 130 di Windows 11',
        ],
    ];
}

test('a ticket gets a per type code, the initial status, and the default team', function () {
    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();

    $this->actingAs($requester)
        ->post(route('tickets.store'), bugPayload($bug))
        ->assertRedirect();

    $ticket = Ticket::query()->firstOrFail();

    expect($ticket->code)->toBe('BUG-0001')
        ->and($ticket->status->name)->toBe('Open')
        ->and($ticket->team->name)->toBe('Dukungan TI')
        ->and($ticket->requester_id)->toBe($requester->id)
        ->and($ticket->priority)->toBe(TicketPriority::High)
        ->and($ticket->data)->toMatchArray([
            'severity' => 'Tinggi',
            'steps' => 'Buka portal, masukkan kata sandi, tekan Masuk.',
            'environment' => 'Chrome 130 di Windows 11',
        ]);

    $location = Location::factory()->create(['name' => 'Ruang rapat']);

    $this->actingAs($requester)->post(route('tickets.store'), [
        'ticket_type_id' => $sarana->id,
        'title' => 'Lampu ruang rapat padam',
        'description' => 'Lampu utama padam sejak pagi.',
        'priority' => 'medium',
        'location_id' => $location->id,
        'data' => ['condition' => 'Rusak berat'],
    ])->assertRedirect();

    expect(Ticket::query()->where('ticket_type_id', $sarana->id)->value('code'))->toBe('FAC-0001');
});

test('codes increment per ticket type', function () {
    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();

    $this->actingAs($requester)->post(route('tickets.store'), bugPayload($bug));
    $this->actingAs($requester)->post(route('tickets.store'), bugPayload($bug));

    expect(Ticket::query()->orderBy('id')->pluck('code')->all())->toBe(['BUG-0001', 'BUG-0002']);
});

test('required custom fields and select options are validated', function () {
    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $payload = bugPayload($bug);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [...$payload, 'data' => ['severity' => '', 'steps' => '', 'environment' => '']])
        ->assertSessionHasErrors(['data.severity', 'data.steps', 'data.environment']);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [...$payload, 'data' => ['severity' => 'Ekstrem', 'steps' => 'Buka', 'environment' => 'Chrome']])
        ->assertSessionHasErrors(['data.severity']);

    expect(Ticket::query()->count())->toBe(0);
});

test('the common fields are validated', function () {
    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $payload = bugPayload($bug);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [...$payload, 'priority' => 'urgent'])
        ->assertSessionHasErrors(['priority']);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [...$payload, 'title' => ''])
        ->assertSessionHasErrors(['title']);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [...$payload, 'ticket_type_id' => 999])
        ->assertSessionHasErrors(['ticket_type_id']);
});

test('attachments are stored and the file type and size are validated', function () {
    Storage::fake('local');

    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();

    $this->actingAs($requester)->post(route('tickets.store'), [
        ...bugPayload($bug),
        'attachments' => [UploadedFile::fake()->create('kendala-portal.png', 120, 'image/png')],
    ])->assertRedirect();

    expect(Ticket::query()->firstOrFail()->getMedia('attachments'))->toHaveCount(1);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [
            ...bugPayload($bug),
            'attachments' => [UploadedFile::fake()->create('payload.exe', 10, 'application/x-msdownload')],
        ])
        ->assertSessionHasErrors(['attachments.0']);

    $this->actingAs($requester)
        ->post(route('tickets.store'), [
            ...bugPayload($bug),
            'attachments' => [UploadedFile::fake()->create('besar.pdf', 6000, 'application/pdf')],
        ])
        ->assertSessionHasErrors(['attachments.0']);

    expect(Ticket::query()->count())->toBe(1);
});

test('the create form receives the configured fields for each ticket type', function () {
    $this->actingAs(User::factory()->requester()->create())
        ->get(route('tickets.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('tickets/create')
            ->has('types', 3)
            ->has('priorities', 4)
        );
});
