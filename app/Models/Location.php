<?php

namespace App\Models;

use Database\Factories\LocationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

#[Fillable(['name', 'parent_id', 'is_active'])]
class Location extends Model
{
    /** @use HasFactory<LocationFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    /**
     * @return BelongsTo<Location, $this>
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'parent_id');
    }

    /**
     * @return HasMany<Location, $this>
     */
    public function children(): HasMany
    {
        return $this->hasMany(Location::class, 'parent_id')->orderBy('name');
    }

    /**
     * @return HasMany<Asset, $this>
     */
    public function assets(): HasMany
    {
        return $this->hasMany(Asset::class);
    }

    /**
     * Nama lengkap dari akar sampai lokasi ini, misalnya "Gedung Utama / Lantai 2".
     */
    public function path(): string
    {
        $names = [$this->name];
        $parent = $this->parent;
        $depth = 0;

        while ($parent instanceof self && $depth < 8) {
            array_unshift($names, $parent->name);
            $parent = $parent->parent;
            $depth++;
        }

        return implode(' / ', $names);
    }

    /**
     * @return Collection<int, int>
     */
    public function descendantIds(): Collection
    {
        $ids = new Collection;

        foreach ($this->children()->get() as $child) {
            $ids->push($child->id);
            $ids = $ids->merge($child->descendantIds());
        }

        return $ids;
    }
}
