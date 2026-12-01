<?php

use App\Models\Team;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use App\Notifications\TicketNotification;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class]);

    $this->support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $this->bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
});

function ticketWithStatus(TicketType $type, string $status, array $attributes = []): Ticket
{
    return Ticket::factory()->for($type, 'type')->create([
        ...$attributes,
        'status_id' => $type->statuses()->where('name', $status)->firstOrFail()->id,
    ]);
}

test('a new ticket notifies the team staff on the database and mail channels', function () {
    Notification::fake();

    $agent = User::factory()->agent($this->support)->create();
    $requester = User::factory()->requester()->create(['team_id' => null]);

    $this->actingAs($requester)->post(route('tickets.store'), [
        'ticket_type_id' => $this->bug->id,
        'title' => 'Portal gagal masuk',
        'description' => 'Halaman kembali ke form masuk.',
        'priority' => 'high',
        'data' => [
            'severity' => 'Tinggi',
            'steps' => 'Buka portal lalu masuk.',
            'environment' => 'Chrome 130',
        ],
    ])->assertRedirect();

    Notification::assertSentTo($agent, TicketNotification::class, function (TicketNotification $notification, array $channels): bool {
        return $notification->kind === 'created'
            && in_array('database', $channels, true)
            && in_array('mail', $channels, true);
    });
});

test('assignment notifies the assignee only', function () {
    Notification::fake();

    $agent = User::factory()->agent($this->support)->create();
    $admin = User::factory()->admin()->create();
    $ticket = ticketWithStatus($this->bug, 'Open', ['team_id' => $this->support->id]);

    $this->actingAs($admin)->patch(route('tickets.assignment', $ticket->code), [
        'team_id' => $this->support->id,
        'assignee_id' => $agent->id,
    ])->assertRedirect();

    Notification::assertSentTo($agent, TicketNotification::class);
    Notification::assertNotSentTo($admin, TicketNotification::class);
});

test('a status change notifies the requester and the assignee but not the actor', function () {
    Notification::fake();

    $requester = User::factory()->requester()->create();
    $agent = User::factory()->agent($this->support)->create();
    $ticket = ticketWithStatus($this->bug, 'Open', [
        'requester_id' => $requester->id,
        'assignee_id' => $agent->id,
        'team_id' => $this->support->id,
    ]);

    $progress = $this->bug->statuses()->where('name', 'In Progress')->firstOrFail();

    $this->actingAs($agent)->patch(route('tickets.status', $ticket->code), ['status_id' => $progress->id]);

    Notification::assertSentTo($requester, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'status');
    Notification::assertNotSentTo($agent, TicketNotification::class);
});

test('internal notes never reach the requester', function () {
    Notification::fake();

    $requester = User::factory()->requester()->create();
    $agent = User::factory()->agent($this->support)->create();
    $otherAgent = User::factory()->agent($this->support)->create();
    $ticket = ticketWithStatus($this->bug, 'Open', [
        'requester_id' => $requester->id,
        'team_id' => $this->support->id,
    ]);

    $this->actingAs($agent)->post(route('tickets.reply', $ticket->code), [
        'type' => 'internal',
        'body' => 'Cek log server dulu.',
    ])->assertRedirect();

    Notification::assertSentTo($otherAgent, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'internal-note');
    Notification::assertNotSentTo($requester, TicketNotification::class);

    $this->actingAs($agent)->post(route('tickets.reply', $ticket->code), [
        'type' => 'public',
        'body' => 'Sudah kami cek.',
    ])->assertRedirect();

    Notification::assertSentTo($requester, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'comment');
});

test('approval requests and decisions notify the active approver and the requester', function () {
    Notification::fake();

    $approver = User::factory()->approver()->create();
    $requester = User::factory()->requester()->create(['supervisor_id' => $approver->id]);
    $purchase = TicketType::query()->where('slug', 'purchase')->firstOrFail();

    $this->actingAs($requester)->post(route('tickets.store'), [
        'ticket_type_id' => $purchase->id,
        'title' => 'Beli kursi',
        'description' => 'Kursi ruang rapat rusak.',
        'priority' => 'medium',
        'data' => ['reason' => 'Kursi rusak'],
    ])->assertRedirect();

    Notification::assertSentTo($approver, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'approval-requested');

    $ticket = Ticket::query()->firstOrFail();

    $this->actingAs($approver)->post(route('tickets.approval.update', $ticket->code), [
        'decision' => 'reject',
        'note' => 'Anggaran habis.',
    ])->assertRedirect();

    Notification::assertSentTo($requester, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'approval-decided');
});

test('the overdue command notifies the assignee and supervisor once', function () {
    Notification::fake();

    $supervisor = User::factory()->agent($this->support)->create();
    $agent = User::factory()->agent($this->support)->create(['supervisor_id' => $supervisor->id]);

    $ticket = ticketWithStatus($this->bug, 'Open', [
        'assignee_id' => $agent->id,
        'team_id' => $this->support->id,
        'due_at' => now()->subHour(),
    ]);

    $this->artisan('tickets:check-overdue')->assertSuccessful();

    Notification::assertSentTo($agent, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'overdue');
    Notification::assertSentTo($supervisor, TicketNotification::class, fn (TicketNotification $notification): bool => $notification->kind === 'overdue');
    expect($ticket->refresh()->sla_notified_at)->not->toBeNull();

    Notification::fake();
    $this->artisan('tickets:check-overdue')->assertSuccessful();

    Notification::assertNothingSent();
});

test('a closed ticket is skipped by the overdue command', function () {
    Notification::fake();

    $agent = User::factory()->agent($this->support)->create();

    ticketWithStatus($this->bug, 'Closed', [
        'assignee_id' => $agent->id,
        'team_id' => $this->support->id,
        'due_at' => now()->subDay(),
    ]);

    $this->artisan('tickets:check-overdue')->assertSuccessful();

    Notification::assertNothingSent();
});
