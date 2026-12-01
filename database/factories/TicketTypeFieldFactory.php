<?php

namespace Database\Factories;

use App\Models\TicketType;
use App\Models\TicketTypeField;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TicketTypeField>
 */
class TicketTypeFieldFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ticket_type_id' => TicketType::factory(),
            'key' => fake()->unique()->word(),
            'label' => fake()->words(2, true),
            'input_type' => 'text',
            'is_required' => false,
            'options' => null,
            'sort_order' => 0,
        ];
    }
}
