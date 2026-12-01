<?php

namespace Database\Seeders;

use App\Models\Division;
use App\Models\Team;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUsersSeeder extends Seeder
{
    /**
     * Seed the accounts used to review each role on a local install.
     */
    public function run(): void
    {
        $team = Team::query()->where('name', 'Dukungan TI')->first();
        $division = Division::query()->where('name', 'Teknologi Informasi')->first();

        $demoUsers = [
            ['name' => 'Admin Helpdesk', 'email' => 'admin@helpdesk.test', 'role' => 'admin', 'team' => null, 'division' => null],
            ['name' => 'Agen Helpdesk', 'email' => 'agent@helpdesk.test', 'role' => 'agent', 'team' => $team, 'division' => $division],
            ['name' => 'Approver Helpdesk', 'email' => 'approver@helpdesk.test', 'role' => 'approver', 'team' => null, 'division' => $division],
            ['name' => 'Requester Helpdesk', 'email' => 'requester@helpdesk.test', 'role' => 'requester', 'team' => null, 'division' => $division],
        ];

        foreach ($demoUsers as $demoUser) {
            $user = User::query()->firstOrCreate(
                ['email' => $demoUser['email']],
                [
                    'name' => $demoUser['name'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );

            $user->forceFill([
                'name' => $demoUser['name'],
                'role' => $demoUser['role'],
                'team_id' => $demoUser['team']?->id,
                'division_id' => $demoUser['division']?->id,
                'is_active' => true,
            ])->save();
        }

        $approver = User::query()->where('email', 'approver@helpdesk.test')->first();

        if ($division !== null && $approver !== null) {
            $division->forceFill(['head_id' => $approver->id])->save();
        }
    }
}
