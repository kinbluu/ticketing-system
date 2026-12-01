<?php

namespace App\Http\Controllers;

use App\Http\Requests\Assets\AssetCategoryRequest;
use App\Http\Requests\Assets\LocationRequest;
use App\Models\AssetCategory;
use App\Models\Location;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AssetCatalogController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', AssetCategory::class);

        return Inertia::render('assets/catalog', [
            'categories' => AssetCategory::query()
                ->withCount('assets')
                ->orderBy('name')
                ->get()
                ->map(fn (AssetCategory $category): array => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'assetCount' => $category->assets_count,
                ])
                ->all(),
            'locations' => Location::query()
                ->with('parent.parent')
                ->withCount('assets')
                ->get()
                ->map(fn (Location $location): array => [
                    'id' => $location->id,
                    'name' => $location->name,
                    'path' => $location->path(),
                    'parentId' => $location->parent_id,
                    'assetCount' => $location->assets_count,
                ])
                ->sortBy('path')
                ->values()
                ->all(),
            'permissions' => [
                'manage' => Gate::allows('create', AssetCategory::class),
            ],
        ]);
    }

    public function storeCategory(AssetCategoryRequest $request): RedirectResponse
    {
        AssetCategory::query()->create([
            'name' => $request->string('name')->value(),
            'is_active' => $request->boolean('is_active', true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori ditambahkan.']);

        return back();
    }

    public function updateCategory(AssetCategoryRequest $request, AssetCategory $category): RedirectResponse
    {
        $category->fill([
            'name' => $request->string('name')->value(),
            'is_active' => $request->boolean('is_active', true),
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori diperbarui.']);

        return back();
    }

    public function destroyCategory(AssetCategory $category): RedirectResponse
    {
        Gate::authorize('delete', $category);

        if ($category->assets()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'Kategori masih dipakai aset. Pindahkan aset itu lebih dulu.',
            ]);
        }

        $category->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori dihapus.']);

        return back();
    }

    public function storeLocation(LocationRequest $request): RedirectResponse
    {
        Location::query()->create([
            'name' => $request->string('name')->value(),
            'parent_id' => $request->filled('parent_id') ? $request->integer('parent_id') : null,
            'is_active' => $request->boolean('is_active', true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lokasi ditambahkan.']);

        return back();
    }

    public function updateLocation(LocationRequest $request, Location $location): RedirectResponse
    {
        $location->fill([
            'name' => $request->string('name')->value(),
            'parent_id' => $request->filled('parent_id') ? $request->integer('parent_id') : null,
            'is_active' => $request->boolean('is_active', true),
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lokasi diperbarui.']);

        return back();
    }

    public function destroyLocation(Location $location): RedirectResponse
    {
        Gate::authorize('delete', $location);

        if ($location->children()->exists() || $location->assets()->exists()) {
            throw ValidationException::withMessages([
                'location' => 'Lokasi masih punya turunan atau aset. Pindahkan isinya lebih dulu.',
            ]);
        }

        $location->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lokasi dihapus.']);

        return back();
    }
}
