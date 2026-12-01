<?php

namespace App\Models;

use App\Enums\AssetStatus;
use Database\Factories\AssetFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

#[Fillable([
    'code', 'name', 'asset_category_id', 'location_id', 'holder_user_id', 'holder_division_id',
    'status', 'purchased_at', 'purchase_price', 'vendor', 'serial_number', 'warranty_until',
    'notes', 'ticket_purchase_item_id',
])]
class Asset extends Model implements HasMedia
{
    /** @use HasFactory<AssetFactory> */
    use HasFactory, InteractsWithMedia;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => AssetStatus::class,
            'purchased_at' => 'date',
            'purchase_price' => 'decimal:2',
            'warranty_until' => 'date',
        ];
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('photos')->useDisk('local');
    }

    /**
     * @return BelongsTo<AssetCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(AssetCategory::class, 'asset_category_id');
    }

    /**
     * @return BelongsTo<Location, $this>
     */
    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function holderUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'holder_user_id');
    }

    /**
     * @return BelongsTo<Division, $this>
     */
    public function holderDivision(): BelongsTo
    {
        return $this->belongsTo(Division::class, 'holder_division_id');
    }

    /**
     * @return BelongsTo<TicketPurchaseItem, $this>
     */
    public function purchaseItem(): BelongsTo
    {
        return $this->belongsTo(TicketPurchaseItem::class, 'ticket_purchase_item_id');
    }

    /**
     * @return HasMany<AssetHistory, $this>
     */
    public function histories(): HasMany
    {
        return $this->hasMany(AssetHistory::class)->latest();
    }

    /**
     * @return BelongsToMany<Ticket, $this>
     */
    public function tickets(): BelongsToMany
    {
        return $this->belongsToMany(Ticket::class, 'ticket_assets')->withTimestamps();
    }

    public function photoUrl(): ?string
    {
        $media = $this->getFirstMedia('photos');

        if ($media === null) {
            return null;
        }

        return route('assets.photo', $this->code);
    }
}
