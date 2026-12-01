<?php

namespace App\Http\Requests\Tickets\Concerns;

use App\Models\TicketType;
use Illuminate\Validation\Rule;

trait ValidatesTicketFields
{
    /**
     * Aturan validasi untuk field khusus Ticket Type.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function fieldRules(?TicketType $type): array
    {
        $rules = [];

        if ($type === null) {
            return $rules;
        }

        foreach ($type->fields as $field) {
            $fieldRules = [$field->is_required ? 'required' : 'nullable'];

            $fieldRules = array_merge($fieldRules, match ($field->input_type) {
                'number' => ['numeric'],
                'date' => ['date'],
                'select' => [Rule::in($field->options ?? [])],
                default => ['string', 'max:5000'],
            });

            $rules['data.'.$field->key] = $fieldRules;
        }

        return $rules;
    }

    /**
     * Simpan hanya nilai field yang dikenal Ticket Type.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function ticketData(TicketType $type, array $data): array
    {
        $values = [];

        foreach ($type->fields as $field) {
            $value = $data[$field->key] ?? null;

            if ($value === null || $value === '') {
                continue;
            }

            $values[$field->key] = $value;
        }

        return $values;
    }
}
