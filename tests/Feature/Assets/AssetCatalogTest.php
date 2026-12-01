<?php

use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Location;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('the catalog lists categories and locations with their hierarchy', function () {
    $admin = User::factory()->admin()->create();
    $category = AssetCategory::factory()->create(['name' => 'Elektronik']);
    $building = Location::factory()->create(['name' => 'Gedung Utama']);
    $floor = Location::factory()->create(['name' => 'Lantai 1', 'parent_id' => $building->id]);
    Asset::factory()->create(['asset_category_id' => $category->id, 'location_id' => $floor->id]);

    $this->actingAs($admin)
        ->get(route('assets.catalog'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('assets/catalog')
            ->has('categories', 1)
            ->where('categories.0.name', 'Elektronik')
            ->where('categories.0.assetCount', 1)
            ->has('locations', 2)
            ->where('locations.1.path', 'Gedung Utama / Lantai 1')
        );
});

test('an admin adds a category and a nested location', function () {
    $admin = User::factory()->admin()->create();
    $building = Location::factory()->create(['name' => 'Gedung Utama']);

    $this->actingAs($admin)
        ->post(route('assets.categories.store'), ['name' => 'Kendaraan'])
        ->assertRedirect();

    $this->actingAs($admin)
        ->post(route('assets.locations.store'), ['name' => 'Lantai 2', 'parent_id' => $building->id])
        ->assertRedirect();

    expect(AssetCategory::query()->where('name', 'Kendaraan')->exists())->toBeTrue();

    $floor = Location::query()->where('name', 'Lantai 2')->firstOrFail();
    expect($floor->parent_id)->toBe($building->id)
        ->and($floor->path())->toBe('Gedung Utama / Lantai 2');
});

test('a location parent may not be itself or its own descendant', function () {
    $admin = User::factory()->admin()->create();
    $building = Location::factory()->create(['name' => 'Gedung Utama']);
    $floor = Location::factory()->create(['name' => 'Lantai 1', 'parent_id' => $building->id]);

    $this->actingAs($admin)
        ->patch(route('assets.locations.update', $building->id), ['name' => 'Gedung Utama', 'parent_id' => $building->id])
        ->assertSessionHasErrors('parent_id');

    $this->actingAs($admin)
        ->patch(route('assets.locations.update', $building->id), ['name' => 'Gedung Utama', 'parent_id' => $floor->id])
        ->assertSessionHasErrors('parent_id');
});

test('a category or location in use cannot be deleted', function () {
    $admin = User::factory()->admin()->create();
    $category = AssetCategory::factory()->create();
    $location = Location::factory()->create();
    Asset::factory()->create(['asset_category_id' => $category->id, 'location_id' => $location->id]);

    $this->actingAs($admin)
        ->delete(route('assets.categories.destroy', $category->id))
        ->assertSessionHasErrors('category');

    $this->actingAs($admin)
        ->delete(route('assets.locations.destroy', $location->id))
        ->assertSessionHasErrors('location');

    expect(AssetCategory::query()->count())->toBe(1)
        ->and(Location::query()->count())->toBe(1);
});

test('only an admin may manage the catalog', function () {
    $category = AssetCategory::factory()->create();
    $location = Location::factory()->create();

    foreach ([
        User::factory()->agent()->create(),
        User::factory()->requester()->create(),
    ] as $user) {
        $this->actingAs($user)
            ->post(route('assets.categories.store'), ['name' => 'Baru'])
            ->assertForbidden();

        $this->actingAs($user)
            ->post(route('assets.locations.store'), ['name' => 'Baru'])
            ->assertForbidden();

        $this->actingAs($user)
            ->delete(route('assets.categories.destroy', $category->id))
            ->assertForbidden();

        $this->actingAs($user)
            ->delete(route('assets.locations.destroy', $location->id))
            ->assertForbidden();
    }
});
