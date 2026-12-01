<?php

namespace App\Models;

use Database\Factories\TicketTypeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'code_prefix', 'default_team_id', 'requires_approval', 'is_active'])]
class TicketType extends Model
{
    /** @use HasFactory<TicketTypeFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'requires_approval' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Team, $this>
     */
    public function defaultTeam(): BelongsTo
    {
        return $this->belongsTo(Team::class, 'default_team_id');
    }

    /**
     * @return HasMany<TicketTypeField, $this>
     */
    public function fields(): HasMany
    {
        return $this->hasMany(TicketTypeField::class)->orderBy('sort_order');
    }

    /**
     * @return HasMany<Status, $this>
     */
    public function statuses(): HasMany
    {
        return $this->hasMany(Status::class)->orderBy('sort_order');
    }

    /**
     * @return HasMany<StatusTransition, $this>
     */
    public function transitions(): HasMany
    {
        return $this->hasMany(StatusTransition::class);
    }

    /**
     * @return HasMany<TicketTypeApprovalStep, $this>
     */
    public function approvalSteps(): HasMany
    {
        return $this->hasMany(TicketTypeApprovalStep::class)->orderBy('sequence');
    }

    /**
     * @return HasMany<Ticket, $this>
     */
    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    public function initialStatus(): ?Status
    {
        return $this->statuses()->where('is_initial', true)->first();
    }
}
