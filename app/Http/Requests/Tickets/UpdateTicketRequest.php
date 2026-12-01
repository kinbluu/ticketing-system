<?php

namespace App\Http\Requests\Tickets;

use App\Enums\TicketPriority;
use App\Http\Requests\Tickets\Concerns\ValidatesPurchaseItems;
use App\Http\Requests\Tickets\Concerns\ValidatesTicketFields;
use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTicketRequest extends FormRequest
{
    use ValidatesPurchaseItems, ValidatesTicketFields;

    public function authorize(): bool
    {
        /** @var Ticket $ticket */
        $ticket = $this->route('ticket');

        return $this->user()?->can('update', $ticket) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Ticket $ticket */
        $ticket = $this->route('ticket');

        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'priority' => ['required', Rule::enum(TicketPriority::class)],
            'due_at' => ['nullable', 'date'],
            'data' => ['nullable', 'array'],
            ...$this->fieldRules($ticket->type),
            ...$this->purchaseItemRules(),
        ];
    }
}
