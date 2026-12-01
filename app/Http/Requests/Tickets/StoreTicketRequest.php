<?php

namespace App\Http\Requests\Tickets;

use App\Enums\TicketPriority;
use App\Http\Requests\Tickets\Concerns\ValidatesPurchaseItems;
use App\Http\Requests\Tickets\Concerns\ValidatesTicketFields;
use App\Models\Ticket;
use App\Models\TicketType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTicketRequest extends FormRequest
{
    use ValidatesPurchaseItems, ValidatesTicketFields;

    public function authorize(): bool
    {
        return $this->user()?->can('create', Ticket::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $type = TicketType::query()->find($this->integer('ticket_type_id'));

        $rules = [
            'ticket_type_id' => ['required', 'integer', Rule::exists('ticket_types', 'id')->where('is_active', true)],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'priority' => ['required', Rule::enum(TicketPriority::class)],
            'due_at' => ['nullable', 'date', 'after:now'],
            'data' => ['nullable', 'array'],
            'attachments' => ['nullable', 'array', 'max:5'],
            'attachments.*' => ['file', 'mimes:png,jpg,jpeg,pdf,txt,log', 'max:5120'],
            ...$this->fieldRules($type),
        ];

        $rules['location_id'] = $type?->slug === 'sarana'
            ? ['required', 'integer', Rule::exists('locations', 'id')->where('is_active', true)]
            : ['nullable', 'integer', Rule::exists('locations', 'id')];

        $rules['asset_id'] = ['nullable', 'integer', Rule::exists('assets', 'id')];

        return [...$rules, ...$this->purchaseItemRules()];
    }
}
