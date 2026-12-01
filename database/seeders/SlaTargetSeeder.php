<?php

namespace Database\Seeders;

use App\Enums\TicketPriority;
use App\Models\SlaTarget;
use Illuminate\Database\Seeder;

class SlaTargetSeeder extends Seeder
{
    /**
     * Target respons dan penyelesaian awal per prioritas, dalam menit.
     */
    public function run(): void
    {
        $targets = [
            TicketPriority::Low->value => ['response' => 480, 'resolution' => 2880],
            TicketPriority::Medium->value => ['response' => 240, 'resolution' => 1440],
            TicketPriority::High->value => ['response' => 60, 'resolution' => 480],
            TicketPriority::Critical->value => ['response' => 30, 'resolution' => 120],
        ];

        foreach ($targets as $priority => $target) {
            SlaTarget::query()->updateOrCreate(
                ['priority' => $priority],
                [
                    'response_minutes' => $target['response'],
                    'resolution_minutes' => $target['resolution'],
                ],
            );
        }
    }
}
