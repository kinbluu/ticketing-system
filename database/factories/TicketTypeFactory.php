<?php

namespace Database\Factories;

use App\Models\TicketType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TicketType>
 */
class TicketTypeFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $words = fake()->unique()->words(2);
        $name = is_array($words) ? implode(' ', $words) : $words;

        return [
            'name' => $name,
            'slug' => str($name)->slug()->value(),
            'code_prefix' => strtoupper(fake()->unique()->lexify('T??')),
            'default_team_id' => null,
            'requires_approval' => false,
            'is_active' => true,
        ];
    }
}
