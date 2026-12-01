<?php

namespace App\Http\Requests\Assets;

use App\Models\AssetCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssetCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        $category = $this->route('category');

        if ($category instanceof AssetCategory) {
            return $this->user()?->can('update', $category) ?? false;
        }

        return $this->user()?->can('create', AssetCategory::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $category = $this->route('category');
        $unique = Rule::unique('asset_categories', 'name');

        if ($category instanceof AssetCategory) {
            $unique->ignore($category->id);
        }

        return [
            'name' => ['required', 'string', 'max:255', $unique],
            'is_active' => ['boolean'],
        ];
    }
}
