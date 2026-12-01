<?php

namespace Database\Seeders;

use App\Models\Team;
use Illuminate\Database\Seeder;

class TeamSeeder extends Seeder
{
    /**
     * Tim kerja yang menjadi antrean tiket.
     */
    public function run(): void
    {
        foreach (['Dukungan TI', 'Fasilitas', 'Pengadaan'] as $name) {
            Team::query()->updateOrCreate(['name' => $name], ['is_active' => true]);
        }
    }
}
