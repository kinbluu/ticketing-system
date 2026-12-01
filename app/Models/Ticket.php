<?php

namespace App\Models;

use App\Enums\TicketApprovalStatus;
use App\Enums\TicketCommentType;
use App\Enums\TicketPriority;
use App\Enums\UserRole;
use Carbon\CarbonInterface;
use Database\Factories\TicketFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

/**
 * @property int $id
 * @property string $code
 * @property int $ticket_type_id
 * @property int $requester_id
 * @property int|null $assignee_id
 * @property int|null $team_id
 * @property int $status_id
 * @property int|null $parent_id
 * @property string $title
 * @property string $description
 * @property TicketPriority $priority
 * @property CarbonInterface|null $due_at
 * @property CarbonInterface|null $first_responded_at
 * @property CarbonInterface|null $resolved_at
 * @property CarbonInterface|null $sla_notified_at
 * @property array<string, mixed>|null $data
 * @property-read TicketType $type
 * @property-read Status $status
 * @property-read Team|null $team
 * @property-read User $requester
 * @property-read User|null $assignee
 */
#[Fillable([
    'code', 'ticket_type_id', 'requester_id', 'assignee_id', 'team_id', 'status_id',
    'parent_id', 'title', 'description', 'priority', 'due_at', 'first_responded_at',
    'resolved_at', 'data',
])]
class Ticket extends Model implements HasMedia
{
    /** @use HasFactory<TicketFactory> */
    use HasFactory, InteractsWithMedia;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'priority' => TicketPriority::class,
            'due_at' => 'datetime',
            'first_responded_at' => 'datetime',
            'resolved_at' => 'datetime',
            'sla_notified_at' => 'datetime',
            'data' => 'array',
        ];
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('attachments');
    }

    public function getRouteKeyName(): string
    {
        return 'code';
    }

    /**
     * @return BelongsTo<TicketType, $this>
     */
    public function type(): BelongsTo
    {
        return $this->belongsTo(TicketType::class, 'ticket_type_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /**
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * @return BelongsTo<Status, $this>
     */
    public function status(): BelongsTo
    {
        return $this->belongsTo(Status::class);
    }

    /**
     * @return BelongsTo<Ticket, $this>
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Ticket::class, 'parent_id');
    }

    /**
     * @return HasMany<Ticket, $this>
     */
    public function children(): HasMany
    {
        return $this->hasMany(Ticket::class, 'parent_id');
    }

    /**
     * @return HasMany<TicketComment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class)->orderBy('created_at')->orderBy('id');
    }

    /**
     * @return HasMany<TicketApproval, $this>
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(TicketApproval::class);
    }

    /**
     * @return HasMany<TicketPurchaseItem, $this>
     */
    public function purchaseItems(): HasMany
    {
        return $this->hasMany(TicketPurchaseItem::class);
    }

    /**
     * @return BelongsToMany<Asset, $this>
     */
    public function assets(): BelongsToMany
    {
        return $this->belongsToMany(Asset::class, 'ticket_assets')->withTimestamps();
    }

    /**
     * Langkah approval aktif: baris pending dengan urutan paling awal.
     */
    public function activeApproval(): ?TicketApproval
    {
        $approvals = $this->approvals()->with('step')->get();

        $rejected = $approvals->contains(
            fn (TicketApproval $approval): bool => $approval->status === TicketApprovalStatus::Rejected,
        );

        if ($rejected) {
            return null;
        }

        return $approvals
            ->where('status', TicketApprovalStatus::Pending)
            ->sortBy(fn (TicketApproval $approval): int => $approval->step->sequence)
            ->first();
    }

    /**
     * Cakupan baca sesuai peran dan relasi objek.
     *
     * @param  Builder<Ticket>  $query
     * @return Builder<Ticket>
     */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return match ($user->role) {
            UserRole::Admin => $query,
            UserRole::Agent => $query->where(fn (Builder $scope) => $scope
                ->where('requester_id', $user->id)
                ->when($user->team_id !== null, fn (Builder $team) => $team->orWhere('team_id', $user->team_id))),
            UserRole::Approver => $query->where(fn (Builder $scope) => $scope
                ->where('requester_id', $user->id)
                ->orWhereHas('approvals', fn (Builder $approval) => $approval->where('approver_id', $user->id))),
            default => $query->where('requester_id', $user->id),
        };
    }

    public function isVisibleTo(User $user): bool
    {
        return match ($user->role) {
            UserRole::Admin => true,
            UserRole::Agent => $this->requester_id === $user->id
                || ($user->team_id !== null && $this->team_id === $user->team_id),
            UserRole::Approver => $this->requester_id === $user->id
                || $this->approvals()->where('approver_id', $user->id)->exists(),
            default => $this->requester_id === $user->id,
        };
    }

    /**
     * Staf yang menangani tiket ini boleh mengelola dan membaca catatan internal.
     */
    public function isStaffedBy(User $user): bool
    {
        return $user->role === UserRole::Admin
            || ($user->role === UserRole::Agent && $user->team_id !== null && $this->team_id === $user->team_id);
    }

    /**
     * Status tujuan yang sah menurut konfigurasi Ticket Type.
     *
     * @return Collection<int, Status>
     */
    public function nextStatuses(): Collection
    {
        $ids = StatusTransition::query()
            ->where('ticket_type_id', $this->ticket_type_id)
            ->where('from_status_id', $this->status_id)
            ->pluck('to_status_id');

        return Status::query()
            ->whereIn('id', $ids)
            ->orderBy('sort_order')
            ->get();
    }

    public function canTransitionTo(Status $status): bool
    {
        return StatusTransition::query()
            ->where('ticket_type_id', $this->ticket_type_id)
            ->where('from_status_id', $this->status_id)
            ->where('to_status_id', $status->id)
            ->exists();
    }

    /**
     * @return Collection<int, TicketComment>
     */
    public function commentsVisibleTo(User $user): Collection
    {
        $comments = $this->comments()->with('user')->get();

        if ($this->isStaffedBy($user)) {
            return $comments;
        }

        return $comments->where('type', TicketCommentType::Public)->values();
    }

    /**
     * @return array{label: string, level: 'overdue'|'soon'|'calm'}
     */
    public function sla(): array
    {
        if ($this->due_at === null) {
            return ['label' => 'Tanpa tenggat', 'level' => 'calm'];
        }

        if ($this->status->is_closed || $this->resolved_at !== null) {
            return ['label' => 'Selesai', 'level' => 'calm'];
        }

        $seconds = $this->due_at->getTimestamp() - now()->getTimestamp();

        if ($seconds < 0) {
            return ['label' => 'Lewat '.self::duration(abs($seconds)), 'level' => 'overdue'];
        }

        if ($seconds < 4 * 3600) {
            return ['label' => self::duration($seconds).' lagi', 'level' => 'soon'];
        }

        if ($this->due_at->isTomorrow()) {
            return ['label' => 'Besok, '.$this->due_at->format('H.i'), 'level' => 'calm'];
        }

        return ['label' => self::dateLabel($this->due_at), 'level' => 'calm'];
    }

    /**
     * Nilai field khusus sesuai definisi Ticket Type.
     *
     * @return array<int, array{key: string, label: string, value: string}>
     */
    public function fieldValues(): array
    {
        $data = $this->data ?? [];
        $values = [];

        foreach ($this->type->fields as $field) {
            $value = $data[$field->key] ?? null;

            if ($value === null || $value === '') {
                continue;
            }

            $values[] = [
                'key' => $field->key,
                'label' => $field->label,
                'value' => (string) $value,
            ];
        }

        return $values;
    }

    private static function duration(int $seconds): string
    {
        $minutes = max(1, (int) round($seconds / 60));

        if ($minutes < 60) {
            return $minutes.' menit';
        }

        $hours = intdiv($minutes, 60);

        if ($hours < 24) {
            return $hours.' jam';
        }

        return intdiv($hours, 24).' hari';
    }

    private static function dateLabel(CarbonInterface $date): string
    {
        $months = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'Mei', 6 => 'Jun',
            7 => 'Jul', 8 => 'Agu', 9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
        ];

        return sprintf('%d %s, %s', $date->day, $months[$date->month], $date->format('H.i'));
    }
}
