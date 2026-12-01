<?php

namespace Database\Factories;

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Location;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Asset>
 */
class AssetFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->bothify('AST-####')),
            'name' => fake()->words(3, true),
            'asset_category_id' => AssetCategory::factory(),
            'location_id' => Location::factory(),
            'status' => AssetStatus::Active,
        ];
    }
}
