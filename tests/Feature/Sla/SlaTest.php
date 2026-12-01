<?php

use App\Enums\TicketPriority;
use App\Models\SlaTarget;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\SlaTargetSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class, SlaTargetSeeder::class]);
});

test('an admin sets the response and resolution targets for every priority', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('sla.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/sla')
            ->has('targets', 4)
            ->where('targets.0.priority', 'low')
        );

    $this->actingAs($admin)
        ->patch(route('sla.update'), [
            'targets' => [
                ['priority' => 'low', 'response_minutes' => 120, 'resolution_minutes' => 600],
                ['priority' => 'medium', 'response_minutes' => 90, 'resolution_minutes' => 480],
                ['priority' => 'high', 'response_minutes' => 30, 'resolution_minutes' => 240],
                ['priority' => 'critical', 'response_minutes' => 15, 'resolution_minutes' => 60],
            ],
        ])
        ->assertRedirect();

    expect(SlaTarget::query()->where('priority', 'critical')->value('resolution_minutes'))->toBe(60);
});

test('only an admin may read or change SLA targets', function () {
    foreach ([User::factory()->agent()->create(), User::factory()->requester()->create()] as $user) {
        $this->actingAs($user)->get(route('sla.edit'))->assertForbidden();
        $this->actingAs($user)->patch(route('sla.update'), [
            'targets' => [
                ['priority' => 'low', 'response_minutes' => 1, 'resolution_minutes' => 1],
            ],
        ])->assertForbidden();
    }
});

test('a new ticket takes its due date from the resolution target of its priority', function () {
    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();

    SlaTarget::query()->where('priority', 'high')->update(['resolution_minutes' => 480]);

    $this->actingAs($requester)->post(route('tickets.store'), [
        'ticket_type_id' => $bug->id,
        'title' => 'Printer macet',
        'description' => 'Antrean cetak berhenti.',
        'priority' => 'high',
        'data' => [
            'severity' => 'Tinggi',
            'steps' => 'Kirim satu dokumen.',
            'environment' => 'Windows 11',
        ],
    ])->assertRedirect();

    $ticket = Ticket::query()->firstOrFail();

    expect($ticket->due_at)->not->toBeNull()
        ->and(abs($ticket->due_at->diffInMinutes(now()->addMinutes(480))))->toBeLessThan(2);
});

test('an explicit due date wins over the SLA target', function () {
    $requester = User::factory()->requester()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $due = now()->addDays(3)->startOfMinute();

    $this->actingAs($requester)->post(route('tickets.store'), [
        'ticket_type_id' => $bug->id,
        'title' => 'Printer macet',
        'description' => 'Antrean cetak berhenti.',
        'priority' => 'high',
        'due_at' => $due->toDateTimeString(),
        'data' => [
            'severity' => 'Tinggi',
            'steps' => 'Kirim satu dokumen.',
            'environment' => 'Windows 11',
        ],
    ])->assertRedirect();

    expect(Ticket::query()->firstOrFail()->due_at->timestamp)->toBe($due->timestamp);
});

test('the SLA indicator marks overdue, soon, and calm tickets', function () {
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $status = $bug->statuses()->where('name', 'Open')->firstOrFail();

    $overdue = Ticket::factory()->for($bug, 'type')->create([
        'status_id' => $status->id,
        'due_at' => now()->subHours(3),
        'priority' => TicketPriority::High,
    ]);

    $soon = Ticket::factory()->for($bug, 'type')->create([
        'status_id' => $status->id,
        'due_at' => now()->addHour(),
        'priority' => TicketPriority::High,
    ]);

    $calm = Ticket::factory()->for($bug, 'type')->create([
        'status_id' => $status->id,
        'due_at' => now()->addDays(5),
        'priority' => TicketPriority::High,
    ]);

    expect($overdue->sla()['level'])->toBe('overdue')
        ->and($soon->sla()['level'])->toBe('soon')
        ->and($calm->sla()['level'])->toBe('calm');
});
