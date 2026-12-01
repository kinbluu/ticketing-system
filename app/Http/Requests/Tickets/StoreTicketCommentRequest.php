<?php

namespace App\Http\Requests\Tickets;

use App\Enums\TicketCommentType;
use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTicketCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Ticket $ticket */
        $ticket = $this->route('ticket');
        $user = $this->user();

        if ($user === null || ! $user->can('view', $ticket)) {
            return false;
        }

        if ($this->input('type') === TicketCommentType::Internal->value) {
            return $user->can('addInternalNote', $ticket);
        }

        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'max:5000'],
            'type' => ['required', Rule::enum(TicketCommentType::class)],
        ];
    }
}
