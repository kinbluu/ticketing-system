<?php

use App\Enums\TicketPriority;
use App\Models\Team;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Database\Seeders\DivisionSeeder;
use Database\Seeders\TeamSeeder;
use Database\Seeders\TicketTypeSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([TeamSeeder::class, DivisionSeeder::class, TicketTypeSeeder::class]);

    $this->bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $this->support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
});

test('the dashboard aggregates only the tickets in the user scope', function () {
    $admin = User::factory()->admin()->create();
    $requester = User::factory()->requester()->create();

    $open = $this->bug->statuses()->where('name', 'Open')->firstOrFail();
    $closed = $this->bug->statuses()->where('name', 'Closed')->firstOrFail();

    Ticket::factory()->for($this->bug, 'type')->create([
        'requester_id' => $requester->id,
        'team_id' => $this->support->id,
        'status_id' => $open->id,
        'due_at' => now()->subHour(),
        'priority' => TicketPriority::High,
    ]);

    Ticket::factory()->for($this->bug, 'type')->create([
        'requester_id' => $requester->id,
        'team_id' => $this->support->id,
        'status_id' => $closed->id,
        'resolved_at' => now()->subMinutes(120),
        'created_at' => now()->subMinutes(300),
    ]);

    Ticket::factory()->for($this->bug, 'type')->create([
        'requester_id' => User::factory()->requester()->create()->id,
        'team_id' => $this->support->id,
        'status_id' => $closed->id,
        'resolved_at' => now(),
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('stats.total', 3)
            ->where('stats.open', 1)
            ->where('stats.overdue', 1)
            ->where('stats.resolved', 2)
            ->has('byStatus', 2)
            ->has('byType', 1)
            ->has('workload', 1)
            ->has('trend', 14)
        );

    $this->actingAs($requester)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats.total', 2)
            ->where('stats.overdue', 1)
        );
});

test('the report filters by type, status, team, and date range', function () {
    $admin = User::factory()->admin()->create();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $facilities = Team::query()->where('name', 'Fasilitas')->firstOrFail();

    $match = Ticket::factory()->for($sarana, 'type')->create([
        'title' => 'Lampu padam',
        'team_id' => $facilities->id,
        'status_id' => $sarana->statuses()->where('name', 'Dikerjakan')->firstOrFail()->id,
        'created_at' => now()->subDays(2),
    ]);

    Ticket::factory()->for($this->bug, 'type')->create([
        'title' => 'Portal error',
        'team_id' => $this->support->id,
        'created_at' => now()->subDays(30),
    ]);

    $this->actingAs($admin)
        ->get(route('reports.index', ['type' => (string) $sarana->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->component('reports/index')
            ->has('tickets', 1)
            ->where('tickets.0.code', $match->code)
        );

    $this->actingAs($admin)
        ->get(route('reports.index', ['status' => 'Dikerjakan', 'team' => (string) $facilities->id]))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 1));

    $this->actingAs($admin)
        ->get(route('reports.index', [
            'from' => now()->subDays(7)->toDateString(),
            'to' => now()->toDateString(),
        ]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 1)
            ->where('tickets.0.title', 'Lampu padam')
        );
});

test('the csv export uses the same filters and access scope', function () {
    $admin = User::factory()->admin()->create();
    $requester = User::factory()->requester()->create();

    $own = Ticket::factory()->for($this->bug, 'type')->create([
        'requester_id' => $requester->id,
        'title' => 'Tiket sendiri',
    ]);

    Ticket::factory()->for($this->bug, 'type')->create([
        'requester_id' => User::factory()->requester()->create()->id,
        'title' => 'Tiket orang lain',
    ]);

    $response = $this->actingAs($requester)->get(route('reports.export'));

    $response->assertOk();
    $content = $response->streamedContent();

    expect($content)->toContain('Kode,Judul,Jenis')
        ->toContain($own->code)
        ->not->toContain('Tiket orang lain');

    $filtered = $this->actingAs($admin)
        ->get(route('reports.export', ['type' => (string) $this->bug->id]))
        ->streamedContent();

    expect($filtered)->toContain('Tiket orang lain');
});

test('guests cannot open the dashboard or the report', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
    $this->get(route('reports.index'))->assertRedirect(route('login'));
    $this->get(route('reports.export'))->assertRedirect(route('login'));
});
