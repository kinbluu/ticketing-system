<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUsersSeeder extends Seeder
{
    /**
     * Seed the accounts used to review each role on a local install.
     */
    public function run(): void
    {
        $demoUsers = [
            ['name' => 'Admin Helpdesk', 'email' => 'admin@helpdesk.test', 'role' => 'admin'],
            ['name' => 'Agen Helpdesk', 'email' => 'agent@helpdesk.test', 'role' => 'agent'],
            ['name' => 'Approver Helpdesk', 'email' => 'approver@helpdesk.test', 'role' => 'approver'],
            ['name' => 'Requester Helpdesk', 'email' => 'requester@helpdesk.test', 'role' => 'requester'],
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
                'is_active' => true,
            ])->save();
        }
    }
}
