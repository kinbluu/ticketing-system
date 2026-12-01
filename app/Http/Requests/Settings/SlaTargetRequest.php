<?php

namespace App\Http\Requests\Settings;

use App\Enums\TicketPriority;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SlaTargetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === UserRole::Admin;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $priorities = implode(',', array_map(
            fn (TicketPriority $priority): string => $priority->value,
            TicketPriority::cases(),
        ));

        return [
            'targets' => ['required', 'array'],
            'targets.*' => ['required', 'array'],
            'targets.*.priority' => ['required', 'string', Rule::in(explode(',', $priorities))],
            'targets.*.response_minutes' => ['required', 'integer', 'min:1', 'max:10080'],
            'targets.*.resolution_minutes' => ['required', 'integer', 'min:1', 'max:525600'],
        ];
    }
}
