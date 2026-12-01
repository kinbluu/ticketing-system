<?php

namespace App\Http\Requests\Tickets;

use App\Models\Status;
use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateTicketStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Ticket $ticket */
        $ticket = $this->route('ticket');

        return $this->user()?->can('transition', $ticket) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'status_id' => ['required', 'integer', 'exists:statuses,id'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Ticket $ticket */
            $ticket = $this->route('ticket');
            $status = Status::query()->find($this->integer('status_id'));

            if ($status === null) {
                return;
            }

            if ($status->ticket_type_id !== $ticket->ticket_type_id) {
                $validator->errors()->add('status_id', 'Status ini milik Ticket Type lain.');

                return;
            }

            if (! $ticket->canTransitionTo($status)) {
                $validator->errors()->add('status_id', 'Status tujuan tidak tersedia dari status sekarang.');
            }
        });
    }
}
