<?php

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Location;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('local');
});

function assetWith(array $attributes = []): Asset
{
    return Asset::factory()->create($attributes);
}

test('guests are redirected to the login page', function () {
    $this->get(route('assets.index'))->assertRedirect(route('login'));
});

test('every employee can read the asset list and detail', function () {
    $asset = assetWith(['name' => 'Laptop ThinkPad']);

    foreach ([
        User::factory()->admin()->create(),
        User::factory()->agent()->create(),
        User::factory()->approver()->create(),
        User::factory()->requester()->create(),
    ] as $user) {
        $this->actingAs($user)
            ->get(route('assets.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assets/index')
                ->has('assets', 1)
                ->where('assets.0.code', $asset->code)
            );

        $this->actingAs($user)
            ->get(route('assets.show', $asset->code))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assets/show')
                ->where('asset.name', 'Laptop ThinkPad')
            );
    }
});

test('the list filters by status, category, location, and search', function () {
    $admin = User::factory()->admin()->create();
    $electronics = AssetCategory::factory()->create(['name' => 'Elektronik']);
    $furniture = AssetCategory::factory()->create(['name' => 'Furnitur']);
    $room = Location::factory()->create(['name' => 'Ruang 101']);

    $laptop = assetWith([
        'code' => 'AST-1000',
        'name' => 'Laptop Dell',
        'asset_category_id' => $electronics->id,
        'location_id' => $room->id,
        'status' => AssetStatus::InRepair,
        'serial_number' => 'SN-DELL-1',
    ]);

    assetWith([
        'code' => 'AST-2000',
        'name' => 'Meja Rapat',
        'asset_category_id' => $furniture->id,
        'location_id' => null,
        'status' => AssetStatus::Active,
    ]);

    $this->actingAs($admin)
        ->get(route('assets.index', ['status' => 'in_repair']))
        ->assertInertia(fn (Assert $page) => $page->has('assets', 1)->where('assets.0.code', $laptop->code));

    $this->actingAs($admin)
        ->get(route('assets.index', ['category' => (string) $furniture->id]))
        ->assertInertia(fn (Assert $page) => $page->has('assets', 1)->where('assets.0.name', 'Meja Rapat'));

    $this->actingAs($admin)
        ->get(route('assets.index', ['location' => (string) $room->id]))
        ->assertInertia(fn (Assert $page) => $page->has('assets', 1)->where('assets.0.code', $laptop->code));

    $this->actingAs($admin)
        ->get(route('assets.index', ['search' => 'dell-1']))
        ->assertInertia(fn (Assert $page) => $page->has('assets', 1)->where('assets.0.code', $laptop->code));

    $this->actingAs($admin)
        ->get(route('assets.index', ['search' => 'tidak ada']))
        ->assertInertia(fn (Assert $page) => $page->has('assets', 0)->where('pagination.total', 0));
});

test('sorting and pagination are driven by the query string', function () {
    $admin = User::factory()->admin()->create();

    foreach (['AST-0003', 'AST-0001', 'AST-0002'] as $code) {
        assetWith(['code' => $code, 'name' => 'Aset '.$code]);
    }

    $this->actingAs($admin)
        ->get(route('assets.index', ['sort' => 'code', 'direction' => 'asc']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('assets.0.code', 'AST-0001')
            ->where('assets.1.code', 'AST-0002')
            ->where('assets.2.code', 'AST-0003')
        );
});

test('the asset row shows the location path from the hierarchy', function () {
    $admin = User::factory()->admin()->create();
    $building = Location::factory()->create(['name' => 'Gedung Utama']);
    $floor = Location::factory()->create(['name' => 'Lantai 1', 'parent_id' => $building->id]);
    $room = Location::factory()->create(['name' => 'Ruang 101', 'parent_id' => $floor->id]);

    assetWith(['location_id' => $room->id]);

    $this->actingAs($admin)
        ->get(route('assets.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('assets.0.location', 'Gedung Utama / Lantai 1 / Ruang 101')
        );
});

test('an admin creates an asset with a photo and gets a history entry', function () {
    $admin = User::factory()->admin()->create();
    $category = AssetCategory::factory()->create();
    $location = Location::factory()->create();

    $response = $this->actingAs($admin)->post(route('assets.store'), [
        'code' => 'ast-0100',
        'name' => 'Printer Baru',
        'asset_category_id' => $category->id,
        'location_id' => $location->id,
        'status' => AssetStatus::Active->value,
        'purchased_at' => '2026-01-05',
        'purchase_price' => 2500000,
        'vendor' => 'PT Sinar Komputer',
        'serial_number' => 'SN-0100',
        'warranty_until' => '2028-01-05',
        'notes' => 'Unit baru',
        'photo' => UploadedFile::fake()->image('printer.png', 12, 12),
    ]);

    $asset = Asset::query()->where('code', 'AST-0100')->firstOrFail();

    $response->assertRedirect(route('assets.show', $asset->code));
    expect($asset->name)->toBe('Printer Baru')
        ->and($asset->status)->toBe(AssetStatus::Active)
        ->and($asset->getMedia('photos'))->toHaveCount(1)
        ->and($asset->histories()->count())->toBe(1);

    $this->assertDatabaseHas('activity_log', ['description' => 'Aset dibuat']);
});

test('asset code and price are validated', function () {
    $admin = User::factory()->admin()->create();
    $category = AssetCategory::factory()->create();
    assetWith(['code' => 'AST-0500']);

    $this->actingAs($admin)
        ->post(route('assets.store'), [
            'code' => 'ast-0500',
            'name' => 'Duplikat',
            'asset_category_id' => $category->id,
            'status' => AssetStatus::Active->value,
        ])
        ->assertSessionHasErrors('code');

    $this->actingAs($admin)
        ->post(route('assets.store'), [
            'code' => 'ast 0501',
            'name' => 'Kode aneh',
            'asset_category_id' => $category->id,
            'status' => AssetStatus::Active->value,
        ])
        ->assertSessionHasErrors('code');

    $this->actingAs($admin)
        ->post(route('assets.store'), [
            'code' => 'AST-0502',
            'name' => 'Harga negatif',
            'asset_category_id' => $category->id,
            'status' => AssetStatus::Active->value,
            'purchase_price' => -1,
        ])
        ->assertSessionHasErrors('purchase_price');
});

test('only an admin may create, update, or delete assets', function () {
    $asset = assetWith();
    $category = AssetCategory::factory()->create();

    foreach ([
        User::factory()->agent()->create(),
        User::factory()->approver()->create(),
        User::factory()->requester()->create(),
    ] as $user) {
        $this->actingAs($user)->get(route('assets.create'))->assertForbidden();
        $this->actingAs($user)->post(route('assets.store'), [
            'code' => 'AST-9000',
            'name' => 'Tidak boleh',
            'asset_category_id' => $category->id,
            'status' => AssetStatus::Active->value,
        ])->assertForbidden();
        $this->actingAs($user)->patch(route('assets.update', $asset->code), ['code' => $asset->code])->assertForbidden();
        $this->actingAs($user)->delete(route('assets.destroy', $asset->code))->assertForbidden();
    }

    expect(Asset::query()->count())->toBe(1);
});

test('updating an asset records the status change and tracked attributes', function () {
    $admin = User::factory()->admin()->create();
    $asset = assetWith(['name' => 'AC Lama', 'status' => AssetStatus::Active]);
    $category = AssetCategory::factory()->create();

    $this->actingAs($admin)
        ->patch(route('assets.update', $asset->code), [
            'code' => $asset->code,
            'name' => 'AC Baru',
            'asset_category_id' => $category->id,
            'location_id' => null,
            'status' => AssetStatus::InRepair->value,
        ])
        ->assertRedirect(route('assets.show', $asset->code));

    $asset->refresh();
    $history = $asset->histories()->first();

    expect($asset->status)->toBe(AssetStatus::InRepair)
        ->and($asset->name)->toBe('AC Baru')
        ->and($history->from_status)->toBe(AssetStatus::Active)
        ->and($history->to_status)->toBe(AssetStatus::InRepair)
        ->and($history->changes)->toHaveKey('Nama');

    $this->assertDatabaseHas('activity_log', ['description' => 'Aset diperbarui']);
});

test('an admin deletes an asset and its photo', function () {
    $admin = User::factory()->admin()->create();
    $asset = assetWith();

    $this->actingAs($admin)
        ->delete(route('assets.destroy', $asset->code))
        ->assertRedirect(route('assets.index'));

    expect(Asset::query()->count())->toBe(0);
    $this->assertDatabaseHas('activity_log', ['description' => 'Aset dihapus']);
});

test('the photo route serves the stored photo only to signed in employees', function () {
    $admin = User::factory()->admin()->create();
    $asset = assetWith();

    $asset->addMedia(UploadedFile::fake()->image('foto.png', 12, 12))->toMediaCollection('photos');

    $this->get(route('assets.photo', $asset->code))->assertRedirect(route('login'));

    $this->actingAs($admin)
        ->get(route('assets.photo', $asset->code))
        ->assertOk()
        ->assertHeader('content-type', 'image/png');
});
