<?php

namespace Database\Factories;

use App\Enums\TicketPriority;
use App\Models\Status;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->bothify('TST-####')),
            'ticket_type_id' => TicketType::factory(),
            'requester_id' => User::factory(),
            'assignee_id' => null,
            'team_id' => null,
            'status_id' => fn (array $attributes): int => $this->initialStatusId((int) $attributes['ticket_type_id']),
            'parent_id' => null,
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'priority' => fake()->randomElement(TicketPriority::cases()),
            'due_at' => now()->addDay(),
            'data' => null,
        ];
    }

    private function initialStatusId(int $ticketTypeId): int
    {
        $status = Status::query()
            ->where('ticket_type_id', $ticketTypeId)
            ->where('is_initial', true)
            ->first();

        if ($status instanceof Status) {
            return $status->id;
        }

        return Status::factory()->initial()->create(['ticket_type_id' => $ticketTypeId])->id;
    }
}
