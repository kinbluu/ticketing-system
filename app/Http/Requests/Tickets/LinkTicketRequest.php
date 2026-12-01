<?php

namespace App\Http\Requests\Tickets;

use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class LinkTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Ticket $ticket */
        $ticket = $this->route('ticket');

        return $this->user()?->can('link', $ticket) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'parent_code' => ['required', 'string', 'max:32', Rule::exists('tickets', 'code')],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Ticket $ticket */
            $ticket = $this->route('ticket');
            $parent = Ticket::query()->where('code', $this->string('parent_code'))->first();

            if ($parent === null) {
                return;
            }

            if ($parent->id === $ticket->id) {
                $validator->errors()->add('parent_code', 'Tiket tidak dapat menjadi parent dirinya sendiri.');

                return;
            }

            if ($this->user()?->cannot('view', $parent)) {
                $validator->errors()->add('parent_code', 'Tiket parent tidak ditemukan.');

                return;
            }

            $ancestor = $parent;
            $guard = 0;

            while ($ancestor !== null && $guard < 50) {
                if ($ancestor->id === $ticket->id) {
                    $validator->errors()->add('parent_code', 'Tautan ini membentuk siklus.');

                    return;
                }

                $ancestor = $ancestor->parent;
                $guard++;
            }
        });
    }
}
