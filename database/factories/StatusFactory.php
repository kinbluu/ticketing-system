<?php

namespace Database\Factories;

use App\Models\Status;
use App\Models\TicketType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Status>
 */
class StatusFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ticket_type_id' => TicketType::factory(),
            'name' => fake()->unique()->words(2, true),
            'color' => 'muted',
            'is_initial' => false,
            'is_closed' => false,
            'sort_order' => 0,
        ];
    }

    public function initial(): static
    {
        return $this->state(fn (array $attributes): array => ['is_initial' => true]);
    }

    public function closed(): static
    {
        return $this->state(fn (array $attributes): array => ['is_closed' => true]);
    }
}
