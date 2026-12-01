<?php

namespace App\Http\Requests\Assets;

use App\Enums\AssetStatus;
use App\Models\Asset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        $asset = $this->route('asset');

        if ($asset instanceof Asset) {
            return $this->user()?->can('update', $asset) ?? false;
        }

        return $this->user()?->can('create', Asset::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('code'))) {
            $this->merge(['code' => strtoupper(trim($this->input('code')))]);
        }
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $asset = $this->route('asset');
        $unique = Rule::unique('assets', 'code');

        if ($asset instanceof Asset) {
            $unique->ignore($asset->id);
        }

        return [
            'code' => ['required', 'string', 'max:32', 'regex:/^[A-Z0-9][A-Z0-9-]*$/', $unique],
            'name' => ['required', 'string', 'max:255'],
            'asset_category_id' => ['required', 'integer', Rule::exists('asset_categories', 'id')],
            'location_id' => ['nullable', 'integer', Rule::exists('locations', 'id')],
            'holder_user_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
            'holder_division_id' => ['nullable', 'integer', Rule::exists('divisions', 'id')],
            'status' => ['required', Rule::enum(AssetStatus::class)],
            'purchased_at' => ['nullable', 'date'],
            'purchase_price' => ['nullable', 'numeric', 'min:0', 'max:99999999999'],
            'vendor' => ['nullable', 'string', 'max:255'],
            'serial_number' => ['nullable', 'string', 'max:255'],
            'warranty_until' => ['nullable', 'date', 'after_or_equal:purchased_at'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'photo' => ['nullable', 'image', 'mimes:png,jpg,jpeg', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.regex' => 'Kode aset hanya boleh memakai huruf kapital, angka, dan tanda hubung.',
        ];
    }
}
