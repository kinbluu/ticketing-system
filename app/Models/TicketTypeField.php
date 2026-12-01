<?php

namespace App\Models;

use Database\Factories\TicketTypeFieldFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string $key
 * @property string $label
 * @property string $input_type
 * @property bool $is_required
 * @property array<int, string>|null $options
 * @property int $sort_order
 */
#[Fillable(['ticket_type_id', 'key', 'label', 'input_type', 'is_required', 'options', 'sort_order'])]
class TicketTypeField extends Model
{
    /** @use HasFactory<TicketTypeFieldFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'options' => 'array',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<TicketType, $this>
     */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
    }
}
