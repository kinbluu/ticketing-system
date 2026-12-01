<?php

namespace App\Http\Requests\Tickets;

use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ConvertPurchaseItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Ticket $ticket */
        $ticket = $this->route('ticket');

        return $this->user()?->can('convert', $ticket) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'max:32', 'regex:/^[A-Za-z0-9][A-Za-z0-9-]*$/', Rule::unique('assets', 'code')],
            'asset_category_id' => ['required', 'integer', Rule::exists('asset_categories', 'id')],
            'location_id' => ['nullable', 'integer', Rule::exists('locations', 'id')],
            'holder_user_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
        ];
    }
}
