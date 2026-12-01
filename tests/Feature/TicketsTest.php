<?php

use App\Enums\TicketCommentType;
use App\Models\Team;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\TicketType;
use App\Models\User;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class]);
});

function ticketFor(string $slug, array $attributes = []): Ticket
{
    $type = TicketType::query()->where('slug', $slug)->firstOrFail();

    return Ticket::factory()->for($type, 'type')->create($attributes);
}

test('the detail page shows the configured metadata and the valid next status', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', [
        'team_id' => $support->id,
        'assignee_id' => $agent->id,
        'title' => 'Portal gudang gagal masuk',
        'data' => ['severity' => 'Tinggi', 'steps' => 'Buka portal', 'environment' => 'Chrome 130'],
    ]);

    TicketComment::factory()->for($ticket)->create([
        'user_id' => $ticket->requester_id,
        'body' => 'Portal mengembalikan saya ke halaman masuk.',
    ]);

    TicketComment::factory()->internal()->for($ticket)->create([
        'user_id' => $agent->id,
        'body' => 'Sudah dicoba pada dua akun uji.',
    ]);

    $this->actingAs($agent)
        ->get(route('tickets.show', $ticket->code))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/show')
            ->where('ticket.code', $ticket->code)
            ->where('ticket.type', 'Bug / Issue')
            ->where('ticket.priority', $ticket->priority->label())
            ->where('ticket.requester', $ticket->requester->name)
            ->where('ticket.team', 'Dukungan TI')
            ->where('ticket.assignee', $agent->name)
            ->has('ticket.comments', 2)
            ->where('ticket.comments.1.internal', true)
            ->has('ticket.fields', 3)
            ->where('ticket.fields.0.label', 'Severity')
            ->where('ticket.fields.0.value', 'Tinggi')
            ->has('ticket.statusOptions', 1)
            ->where('ticket.statusOptions.0.label', 'In Progress')
            ->where('ticket.permissions.update', true)
        );
});

test('a requester does not receive internal notes', function () {
    $ticket = ticketFor('bug');
    $agent = User::factory()->agent()->create();

    TicketComment::factory()->for($ticket)->create(['user_id' => $ticket->requester_id, 'body' => 'Komentar publik']);
    TicketComment::factory()->internal()->for($ticket)->create(['user_id' => $agent->id, 'body' => 'Catatan rahasia']);

    $this->actingAs($ticket->requester)
        ->get(route('tickets.show', $ticket->code))
        ->assertInertia(fn (Assert $page) => $page
            ->has('ticket.comments', 1)
            ->where('ticket.comments.0.body', 'Komentar publik')
            ->where('ticket.permissions.internalNote', false)
            ->where('ticket.permissions.update', false)
        );
});

test('the requester timeline hides internal note entries', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);

    $this->actingAs($agent)
        ->post(route('tickets.reply', $ticket->code), [
            'type' => 'internal',
            'body' => 'Catatan rahasia untuk tim.',
        ])
        ->assertRedirect();

    $this->actingAs($ticket->requester)
        ->get(route('tickets.show', $ticket->code))
        ->assertInertia(fn (Assert $page) => $page
            ->where('ticket.history', fn ($history): bool => collect($history)
                ->pluck('text')
                ->every(fn ($text): bool => ! str_contains((string) $text, 'Catatan internal')))
        );

    $this->actingAs($agent)
        ->get(route('tickets.show', $ticket->code))
        ->assertInertia(fn (Assert $page) => $page
            ->where('ticket.history', fn ($history): bool => collect($history)
                ->pluck('text')
                ->contains(fn ($text): bool => str_contains((string) $text, 'Catatan internal')))
        );
});

test('a requester cannot write an internal note', function () {
    $ticket = ticketFor('bug');

    $this->actingAs($ticket->requester)
        ->post(route('tickets.reply', $ticket->code), [
            'type' => 'internal',
            'body' => 'Mencoba menulis catatan internal.',
        ])
        ->assertForbidden();

    expect(TicketComment::query()->count())->toBe(0);
});

test('staff notes are stored and a public staff reply records the first response', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id, 'first_responded_at' => null]);

    $this->actingAs($agent)
        ->post(route('tickets.reply', $ticket->code), [
            'type' => 'internal',
            'body' => 'Kendala direproduksi pada dua akun uji.',
        ])
        ->assertRedirect();

    expect($ticket->comments()->firstOrFail()->type)->toBe(TicketCommentType::Internal)
        ->and($ticket->fresh()->first_responded_at)->toBeNull();

    $this->actingAs($agent)
        ->post(route('tickets.reply', $ticket->code), [
            'type' => 'public',
            'body' => 'Kami sedang menelusuri masalah ini.',
        ])
        ->assertRedirect();

    expect($ticket->fresh()->first_responded_at)->not->toBeNull();
});

test('a status change follows the configured transitions', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);

    $inProgress = $ticket->type->statuses()->where('name', 'In Progress')->firstOrFail();

    $this->actingAs($agent)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $inProgress->id])
        ->assertRedirect();

    expect($ticket->fresh()->status->name)->toBe('In Progress');

    $resolved = $ticket->type->statuses()->where('name', 'Resolved')->firstOrFail();

    $this->actingAs($agent)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $resolved->id])
        ->assertSessionHasErrors(['status_id']);

    expect($ticket->fresh()->status->name)->toBe('In Progress');
});

test('a status from another ticket type is rejected', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);
    $foreign = TicketType::query()->where('slug', 'sarana')->firstOrFail()
        ->statuses()->where('name', 'Diverifikasi')->firstOrFail();

    $this->actingAs($agent)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $foreign->id])
        ->assertSessionHasErrors(['status_id']);
});

test('a requester cannot change the status, assign, edit, or delete a ticket', function () {
    $ticket = ticketFor('bug');
    $inProgress = $ticket->type->statuses()->where('name', 'In Progress')->firstOrFail();

    $this->actingAs($ticket->requester)
        ->patch(route('tickets.status', $ticket->code), ['status_id' => $inProgress->id])
        ->assertForbidden();

    $this->actingAs($ticket->requester)
        ->patch(route('tickets.assignment', $ticket->code), ['team_id' => $ticket->team_id])
        ->assertForbidden();

    $this->actingAs($ticket->requester)
        ->patch(route('tickets.update', $ticket->code), [
            'title' => 'Judul baru',
            'description' => $ticket->description,
            'priority' => 'low',
            'data' => ['severity' => 'Rendah', 'steps' => 'Buka', 'environment' => 'Chrome'],
        ])
        ->assertForbidden();

    $this->actingAs($ticket->requester)
        ->delete(route('tickets.destroy', $ticket->code))
        ->assertForbidden();

    expect($ticket->fresh())->not->toBeNull();
});

test('a ticket outside the team scope is not readable or writable', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $facilities = Team::query()->where('name', 'Fasilitas')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $facilities->id]);

    $this->actingAs($agent)->get(route('tickets.show', $ticket->code))->assertForbidden();
    $this->actingAs($agent)
        ->patch(route('tickets.update', $ticket->code), [
            'title' => 'Judul baru',
            'description' => $ticket->description,
            'priority' => 'low',
            'data' => ['severity' => 'Rendah', 'steps' => 'Buka', 'environment' => 'Chrome'],
        ])
        ->assertForbidden();
});

test('an autorized agent can edit a ticket and its custom fields', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);

    $this->actingAs($agent)
        ->patch(route('tickets.update', $ticket->code), [
            'title' => 'Portal gudang gagal masuk setelah reset',
            'description' => 'Deskripsi terbaru.',
            'priority' => 'critical',
            'data' => ['severity' => 'Kritis', 'steps' => 'Buka portal', 'environment' => 'Firefox 132'],
        ])
        ->assertRedirect();

    $ticket->refresh();

    expect($ticket->title)->toBe('Portal gudang gagal masuk setelah reset')
        ->and($ticket->priority->value)->toBe('critical')
        ->and($ticket->data['environment'])->toBe('Firefox 132');
});

test('an admin can delete a ticket together with its attachments', function () {
    Storage::fake('local');

    $admin = User::factory()->admin()->create();
    $ticket = ticketFor('bug');
    $ticket->addMedia(UploadedFile::fake()->create('log.txt', 10, 'text/plain'))
        ->toMediaCollection('attachments', 'local');

    $mediaId = $ticket->getMedia('attachments')->firstOrFail()->id;

    $this->actingAs($admin)
        ->delete(route('tickets.destroy', $ticket->code))
        ->assertRedirect(route('tickets.index'));

    $this->assertDatabaseMissing('tickets', ['id' => $ticket->id]);
    $this->assertDatabaseMissing('media', ['id' => $mediaId]);
});

test('assignment updates the team and the assignee', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $facilities = Team::query()->where('name', 'Fasilitas')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $target = User::factory()->agent($facilities)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);

    $this->actingAs($agent)
        ->patch(route('tickets.assignment', $ticket->code), [
            'team_id' => $facilities->id,
            'assignee_id' => $target->id,
        ])
        ->assertRedirect();

    $ticket->refresh();

    expect($ticket->team_id)->toBe($facilities->id)
        ->and($ticket->assignee_id)->toBe($target->id);
});

test('an assignee must be an active staff account', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $requester = User::factory()->requester()->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);

    $this->actingAs($agent)
        ->patch(route('tickets.assignment', $ticket->code), [
            'team_id' => $support->id,
            'assignee_id' => $requester->id,
        ])
        ->assertSessionHasErrors(['assignee_id']);
});

test('a ticket can be linked to a parent ticket and the relation is displayed', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $parent = ticketFor('sarana', ['team_id' => $support->id]);
    $child = ticketFor('purchase', ['team_id' => $support->id, 'requester_id' => $agent->id]);

    $this->actingAs($agent)
        ->post(route('tickets.parent.store', $child->code), ['parent_code' => $parent->code])
        ->assertRedirect();

    expect($child->fresh()->parent_id)->toBe($parent->id);

    $this->actingAs($agent)
        ->get(route('tickets.show', $child->code))
        ->assertInertia(fn (Assert $page) => $page
            ->where('ticket.parent.code', $parent->code)
        );

    $this->actingAs($agent)
        ->get(route('tickets.show', $parent->code))
        ->assertInertia(fn (Assert $page) => $page
            ->has('ticket.children', 1)
            ->where('ticket.children.0.code', $child->code)
        );
});

test('a ticket cannot be its own parent and links cannot form a cycle', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $first = ticketFor('sarana', ['team_id' => $support->id]);
    $second = ticketFor('purchase', ['team_id' => $support->id]);

    $this->actingAs($agent)
        ->post(route('tickets.parent.store', $first->code), ['parent_code' => $first->code])
        ->assertSessionHasErrors(['parent_code']);

    $this->actingAs($agent)
        ->post(route('tickets.parent.store', $second->code), ['parent_code' => $first->code])
        ->assertRedirect();

    $this->actingAs($agent)
        ->post(route('tickets.parent.store', $first->code), ['parent_code' => $second->code])
        ->assertSessionHasErrors(['parent_code']);

    expect($first->fresh()->parent_id)->toBeNull();
});

test('related tickets outside the reader scope are hidden', function () {
    $admin = User::factory()->admin()->create();
    $requester = User::factory()->requester()->create();
    $facilities = Team::query()->where('name', 'Fasilitas')->firstOrFail();
    $parent = ticketFor('sarana', [
        'team_id' => $facilities->id,
        'requester_id' => User::factory()->create()->id,
    ]);
    $child = ticketFor('purchase', [
        'team_id' => $facilities->id,
        'requester_id' => $requester->id,
    ]);

    $this->actingAs($admin)
        ->post(route('tickets.parent.store', $child->code), ['parent_code' => $parent->code])
        ->assertRedirect();

    $this->actingAs($requester)
        ->get(route('tickets.show', $child->code))
        ->assertInertia(fn (Assert $page) => $page->where('ticket.parent', null));
});

test('a requester cannot link tickets', function () {
    $ticket = ticketFor('purchase');
    $parent = ticketFor('sarana', ['requester_id' => $ticket->requester_id]);

    $this->actingAs($ticket->requester)
        ->post(route('tickets.parent.store', $ticket->code), ['parent_code' => $parent->code])
        ->assertForbidden();
});

test('attachments can be uploaded to an existing ticket and downloaded by permitted readers', function () {
    Storage::fake('local');

    $ticket = ticketFor('bug');
    $other = User::factory()->requester()->create();

    $this->actingAs($ticket->requester)
        ->post(route('tickets.attachments.store', $ticket->code), [
            'attachments' => [UploadedFile::fake()->create('log.txt', 10, 'text/plain')],
        ])
        ->assertRedirect();

    $media = $ticket->getMedia('attachments')->firstOrFail();
    $url = route('tickets.attachments.download', ['ticket' => $ticket->code, 'media' => $media->id]);

    $this->actingAs($ticket->requester)->get($url)->assertOk()->assertDownload('log.txt');
    $this->actingAs($other)->get($url)->assertForbidden();
});

test('an attachment can only be downloaded through its own ticket', function () {
    Storage::fake('local');

    $first = ticketFor('bug');
    $second = ticketFor('bug');

    $media = $second->addMedia(UploadedFile::fake()->create('log.txt', 10, 'text/plain'))
        ->toMediaCollection('attachments', 'local');

    $this->actingAs($first->requester)
        ->get(route('tickets.attachments.download', ['ticket' => $first->code, 'media' => $media->id]))
        ->assertNotFound();
});

test('the edit page is only available to staff who handle the ticket', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $ticket = ticketFor('bug', ['team_id' => $support->id]);

    $this->actingAs($agent)
        ->get(route('tickets.edit', $ticket->code))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/edit')
            ->where('ticket.code', $ticket->code)
            ->has('ticket.fields', 3)
        );

    $this->actingAs($ticket->requester)
        ->get(route('tickets.edit', $ticket->code))
        ->assertForbidden();
});
