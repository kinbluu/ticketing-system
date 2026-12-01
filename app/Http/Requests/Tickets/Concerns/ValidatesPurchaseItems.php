<?php

namespace App\Http\Requests\Tickets\Concerns;

trait ValidatesPurchaseItems
{
    /**
     * @return array<string, array<int, mixed>>
     */
    protected function purchaseItemRules(): array
    {
        return [
            'items' => ['nullable', 'array', 'max:50'],
            'items.*.name' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:99999999999'],
            'items.*.vendor' => ['nullable', 'string', 'max:255'],
            'items.*.notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
