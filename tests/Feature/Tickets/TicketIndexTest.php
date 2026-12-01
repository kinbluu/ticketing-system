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
});

test('guests are redirected to the login page', function () {
    $this->get(route('tickets.index'))->assertRedirect(route('login'));
});

test('a requester only sees their own tickets', function () {
    $requester = User::factory()->requester()->create();
    $other = User::factory()->requester()->create();
    $type = TicketType::query()->where('slug', 'bug')->firstOrFail();

    $own = Ticket::factory()->for($type, 'type')->create([
        'requester_id' => $requester->id,
        'title' => 'Portal gudang gagal masuk',
    ]);

    Ticket::factory()->for($type, 'type')->create([
        'requester_id' => $other->id,
        'title' => 'Tiket orang lain',
    ]);

    $this->actingAs($requester)
        ->get(route('tickets.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/index')
            ->has('tickets', 1)
            ->where('tickets.0.code', $own->code)
            ->where('pagination.total', 1)
        );
});

test('an agent sees their team tickets and the tickets they requested', function () {
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $facilities = Team::query()->where('name', 'Fasilitas')->firstOrFail();
    $agent = User::factory()->agent($support)->create();
    $type = TicketType::query()->where('slug', 'bug')->firstOrFail();

    $teamTicket = Ticket::factory()->for($type, 'type')->create([
        'requester_id' => User::factory()->create()->id,
        'team_id' => $support->id,
    ]);

    $ownTicket = Ticket::factory()->for($type, 'type')->create([
        'requester_id' => $agent->id,
        'team_id' => $facilities->id,
    ]);

    Ticket::factory()->for($type, 'type')->create([
        'requester_id' => User::factory()->create()->id,
        'team_id' => $facilities->id,
    ]);

    $this->actingAs($agent)
        ->get(route('tickets.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 2)
            ->where('tickets.0.code', $ownTicket->code)
            ->where('tickets.1.code', $teamTicket->code)
        );
});

test('an admin sees every ticket', function () {
    $type = TicketType::query()->where('slug', 'bug')->firstOrFail();

    Ticket::factory()->count(4)->for($type, 'type')->create();

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('tickets.index'))
        ->assertInertia(fn (Assert $page) => $page->where('pagination.total', 4));
});

test('the mine page lists tickets the user requested', function () {
    $requester = User::factory()->requester()->create();
    $type = TicketType::query()->where('slug', 'bug')->firstOrFail();

    $mine = Ticket::factory()->for($type, 'type')->create([
        'requester_id' => $requester->id,
        'assignee_id' => User::factory()->agent()->create()->id,
    ]);

    Ticket::factory()->for($type, 'type')->create([
        'requester_id' => User::factory()->create()->id,
        'assignee_id' => $requester->id,
    ]);

    $this->actingAs($requester)
        ->get(route('tickets.mine'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/index')
            ->where('scope', 'mine')
            ->has('tickets', 1)
            ->where('tickets.0.code', $mine->code)
        );
});

test('filters narrow the list by status, priority, team, type, and search', function () {
    $admin = User::factory()->admin()->create();
    $bug = TicketType::query()->where('slug', 'bug')->firstOrFail();
    $sarana = TicketType::query()->where('slug', 'sarana')->firstOrFail();
    $support = Team::query()->where('name', 'Dukungan TI')->firstOrFail();
    $facilities = Team::query()->where('name', 'Fasilitas')->firstOrFail();

    $pending = Ticket::factory()->for($bug, 'type')->create([
        'title' => 'Printer macet',
        'team_id' => $support->id,
        'priority' => TicketPriority::High,
        'status_id' => $bug->statuses()->where('name', 'Pending')->firstOrFail()->id,
    ]);

    Ticket::factory()->for($sarana, 'type')->create([
        'title' => 'Lampu padam',
        'team_id' => $facilities->id,
        'priority' => TicketPriority::Low,
    ]);

    $this->actingAs($admin)
        ->get(route('tickets.index', ['status' => 'Pending']))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 1)->where('tickets.0.code', $pending->code));

    $this->actingAs($admin)
        ->get(route('tickets.index', ['priority' => 'high']))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 1)->where('tickets.0.code', $pending->code));

    $this->actingAs($admin)
        ->get(route('tickets.index', ['team' => (string) $facilities->id]))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 1)->where('tickets.0.title', 'Lampu padam'));

    $this->actingAs($admin)
        ->get(route('tickets.index', ['type' => (string) $sarana->id]))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 1)->where('tickets.0.title', 'Lampu padam'));

    $this->actingAs($admin)
        ->get(route('tickets.index', ['search' => 'printer']))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 1)->where('tickets.0.code', $pending->code));

    $this->actingAs($admin)
        ->get(route('tickets.index', ['search' => 'tidak ada']))
        ->assertInertia(fn (Assert $page) => $page->has('tickets', 0)->where('pagination.total', 0));
});

test('sorting and pagination are driven by the query string', function () {
    $admin = User::factory()->admin()->create();
    $type = TicketType::query()->where('slug', 'bug')->firstOrFail();

    foreach (['C', 'A', 'B', 'D'] as $suffix) {
        Ticket::factory()->for($type, 'type')->create([
            'title' => 'Tiket '.$suffix,
            'status_id' => $type->statuses()->where('name', 'In Progress')->firstOrFail()->id,
        ]);
    }

    $this->actingAs($admin)
        ->get(route('tickets.index', ['sort' => 'title', 'direction' => 'asc']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('sort', 'title')
            ->where('direction', 'asc')
            ->where('tickets.0.title', 'Tiket A')
            ->where('tickets.1.title', 'Tiket B')
            ->where('tickets.2.title', 'Tiket C')
            ->whereNot('pagination.nextHref', null)
        );

    $this->actingAs($admin)
        ->get(route('tickets.index', ['sort' => 'title', 'direction' => 'asc', 'page' => 2, 'status' => 'In Progress']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 1)
            ->where('tickets.0.title', 'Tiket D')
            ->where('pagination.from', 4)
            ->where('pagination.to', 4)
            ->where('pagination.nextHref', null)
            ->whereNot('pagination.previousHref', null)
        );

    $this->actingAs($admin)
        ->get(route('tickets.index', ['sort' => 'status', 'direction' => 'asc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('sort', 'status'));

    $this->actingAs($admin)
        ->get(route('tickets.index', ['sort' => 'priority', 'direction' => 'desc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('sort', 'priority'));
});

test('an unknown sort column falls back to the newest ticket', function () {
    $admin = User::factory()->admin()->create();
    $type = TicketType::query()->where('slug', 'bug')->firstOrFail();

    Ticket::factory()->for($type, 'type')->create(['title' => 'Lama']);
    $newest = Ticket::factory()->for($type, 'type')->create(['title' => 'Baru']);

    $this->actingAs($admin)
        ->get(route('tickets.index', ['sort' => 'description']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('sort', 'created_at')
            ->where('tickets.0.code', $newest->code)
        );
});
