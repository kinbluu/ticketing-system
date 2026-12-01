<?php

use App\Models\Asset;
use App\Models\User;

test('the qr page renders the asset label for authorized employees', function () {
    $asset = Asset::factory()->create(['code' => 'AST-0042', 'name' => 'Proyektor']);

    $this->actingAs(User::factory()->requester()->create())
        ->get(route('assets.qr', $asset->code))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('assets/qr')
            ->where('asset.code', 'AST-0042')
            ->where('asset.name', 'Proyektor')
        );

});

test('the qr page requires authentication', function () {
    $asset = Asset::factory()->create(['code' => 'AST-0043']);

    $this->get(route('assets.qr', $asset->code))->assertRedirect(route('login'));
});

test('the scan page is available for employees', function () {
    $this->actingAs(User::factory()->agent()->create())
        ->get(route('assets.scan'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('assets/scan'));
});

test('the lookup resolves a scanned code to the asset detail url', function () {
    $asset = Asset::factory()->create(['code' => 'AST-0099']);

    $this->actingAs(User::factory()->requester()->create())
        ->getJson(route('assets.lookup', ['code' => 'ast-0099']))
        ->assertOk()
        ->assertJson([
            'code' => 'AST-0099',
            'url' => route('assets.show', 'AST-0099'),
        ]);

    $this->actingAs(User::factory()->requester()->create())
        ->getJson(route('assets.lookup', ['code' => 'AST-0000']))
        ->assertNotFound();
});
