<?php

namespace Database\Factories;

use App\Models\Status;
use App\Models\StatusTransition;
use App\Models\TicketType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StatusTransition>
 */
class StatusTransitionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ticket_type_id' => TicketType::factory(),
            'from_status_id' => Status::factory(),
            'to_status_id' => Status::factory(),
            'asset_status' => null,
        ];
    }
}
