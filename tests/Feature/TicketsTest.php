<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $this->get(route('tickets.index'))->assertRedirect(route('login'));
});

test('the list shows the first page of sample tickets', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('tickets.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/index')
            ->has('tickets', 3)
            ->where('tickets.0.code', 'HD-0104')
            ->where('tickets.1.code', 'HD-0103')
            ->where('tickets.2.code', 'HD-0102')
            ->where('pagination.total', 6)
            ->where('pagination.from', 1)
            ->where('pagination.to', 3)
            ->where('pagination.previousHref', null)
            ->whereNot('pagination.nextHref', null)
        );
});

test('the list filters by status, priority, team, and search', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('tickets.index', ['status' => 'Approval']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 1)
            ->where('tickets.0.code', 'HD-0102')
        );

    $this->get(route('tickets.index', ['team' => 'Fasilitas']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 1)
            ->where('tickets.0.code', 'HD-0103')
        );

    $this->get(route('tickets.index', ['search' => 'vpn']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 1)
            ->where('tickets.0.code', 'HD-0099')
        );

    $this->get(route('tickets.index', ['search' => 'tidak ada']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 0)
            ->where('pagination.total', 0)
        );
});

test('the second page continues the list', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('tickets.index', ['page' => 2]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tickets', 3)
            ->where('tickets.0.code', 'HD-0101')
            ->where('pagination.from', 4)
            ->where('pagination.to', 6)
            ->where('pagination.nextHref', null)
            ->whereNot('pagination.previousHref', null)
        );
});

test('the mine scope keeps tickets assigned to the signed in user', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('tickets.index', ['scope' => 'mine']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('scope', 'mine')
            ->has('tickets', 2)
            ->where('tickets.0.assignee', $user->name)
            ->where('tickets.1.assignee', $user->name)
        );
});

test('the detail page shows the conversation and metadata', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('tickets.show', 'HD-0104'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/show')
            ->where('ticket.code', 'HD-0104')
            ->where('ticket.type', 'Bug / Issue')
            ->where('ticket.status', 'In Progress')
            ->has('ticket.comments', 2)
            ->where('ticket.comments.1.internal', true)
            ->has('ticket.history', 1)
            ->has('ticket.attachments', 1)
            ->has('ticket.statusOptions', 5)
        );
});

test('an unknown ticket code is not found', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('tickets.show', 'HD-9999'))->assertNotFound();
});

test('a reply is added to the conversation', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->post(route('tickets.reply', 'HD-0104'), [
        'body' => 'Sudah dicoba pada akun kedua.',
        'visibility' => 'internal',
    ])->assertRedirect();

    $this->get(route('tickets.show', 'HD-0104'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('ticket.comments', 3)
            ->where('ticket.comments.2.internal', true)
            ->where('ticket.comments.2.author', $user->name)
            ->where('ticket.comments.2.body', 'Sudah dicoba pada akun kedua.')
        );
});

test('a reply needs a body and a known visibility', function () {
    $this->actingAs(User::factory()->create());

    $this->post(route('tickets.reply', 'HD-0104'), [
        'body' => '',
        'visibility' => 'rahasia',
    ])->assertSessionHasErrors(['body', 'visibility']);
});

test('a spoofed patch request stores the new status', function () {
    $this->actingAs(User::factory()->create());

    $this->post(route('tickets.status', 'HD-0104').'?_method=PATCH', [
        'status' => 'Selesai',
    ])->assertRedirect();

    $this->get(route('tickets.show', 'HD-0104'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('ticket.status', 'Selesai')
            ->has('ticket.history', 2)
        );
});

test('an unknown status is rejected', function () {
    $this->actingAs(User::factory()->create());

    $this->post(route('tickets.status', 'HD-0104').'?_method=PATCH', [
        'status' => 'Dibatalkan',
    ])->assertSessionHasErrors(['status']);
});
