<?php

namespace App\Http\Requests\Assets;

use App\Models\Location;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LocationRequest extends FormRequest
{
    public function authorize(): bool
    {
        $location = $this->route('location');

        if ($location instanceof Location) {
            return $this->user()?->can('update', $location) ?? false;
        }

        return $this->user()?->can('create', Location::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $location = $this->route('location');
        $exists = Rule::exists('locations', 'id');

        if ($location instanceof Location) {
            $exists->whereNot('id', $location->id);
        }

        return [
            'name' => ['required', 'string', 'max:255'],
            'parent_id' => [
                'nullable',
                'integer',
                $exists,
                function (string $attribute, mixed $value, Closure $fail) use ($location): void {
                    if (! $location instanceof Location || ! is_numeric($value)) {
                        return;
                    }

                    if ($location->descendantIds()->contains((int) $value)) {
                        $fail('Lokasi induk tidak boleh berasal dari turunan lokasi ini.');
                    }
                },
            ],
            'is_active' => ['boolean'],
        ];
    }
}
