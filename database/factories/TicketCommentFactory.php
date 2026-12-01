<?php

namespace Database\Factories;

use App\Enums\TicketCommentType;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TicketComment>
 */
class TicketCommentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ticket_id' => Ticket::factory(),
            'user_id' => User::factory(),
            'type' => TicketCommentType::Public,
            'body' => fake()->paragraph(),
        ];
    }

    public function internal(): static
    {
        return $this->state(fn (array $attributes): array => ['type' => TicketCommentType::Internal]);
    }
}
