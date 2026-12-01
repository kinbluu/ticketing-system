<?php

namespace Database\Seeders;

use App\Models\Division;
use Illuminate\Database\Seeder;

class DivisionSeeder extends Seeder
{
    /**
     * Divisi yang menjadi penentu langkah approval.
     */
    public function run(): void
    {
        foreach (['Teknologi Informasi', 'Umum', 'Keuangan'] as $name) {
            Division::query()->updateOrCreate(['name' => $name], ['is_active' => true]);
        }
    }
}
