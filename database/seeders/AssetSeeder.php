<?php

namespace Database\Seeders;

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Location;
use App\Models\User;
use Illuminate\Database\Seeder;

class AssetSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [];

        foreach (['Elektronik', 'Furnitur', 'Kendaraan', 'Peralatan Kantor'] as $name) {
            $categories[$name] = AssetCategory::query()->firstOrCreate(['name' => $name], ['is_active' => true]);
        }

        $locations = $this->locations();
        $holder = User::query()->where('email', 'agent@helpdesk.test')->first();

        foreach ($this->assets() as $definition) {
            Asset::query()->updateOrCreate(
                ['code' => $definition['code']],
                [
                    'name' => $definition['name'],
                    'asset_category_id' => $categories[$definition['category']]->id,
                    'location_id' => $locations[$definition['location']]->id,
                    'holder_user_id' => $holder?->id,
                    'status' => $definition['status'],
                    'purchased_at' => $definition['purchased_at'],
                    'purchase_price' => $definition['purchase_price'],
                    'vendor' => $definition['vendor'],
                    'serial_number' => $definition['serial_number'],
                    'warranty_until' => $definition['warranty_until'],
                    'notes' => null,
                ],
            );
        }
    }

    /**
     * @return array<string, Location>
     */
    private function locations(): array
    {
        $tree = [
            'Gedung Utama' => ['Lantai 1' => ['Ruang 101', 'Ruang 102']],
            'Gedung B' => ['Lantai 2' => ['Ruang 201']],
        ];

        /** @var array<string, Location> $created */
        $created = [];

        foreach ($tree as $building => $floors) {
            $created[$building] = Location::query()->firstOrCreate(['name' => $building, 'parent_id' => null]);

            foreach ($floors as $floor => $rooms) {
                $created[$floor] = Location::query()->firstOrCreate(['name' => $floor, 'parent_id' => $created[$building]->id]);

                foreach ($rooms as $room) {
                    $created[$room] = Location::query()->firstOrCreate(['name' => $room, 'parent_id' => $created[$floor]->id]);
                }
            }
        }

        return $created;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function assets(): array
    {
        return [
            [
                'code' => 'AST-0001',
                'name' => 'Laptop ThinkPad T14',
                'category' => 'Elektronik',
                'location' => 'Ruang 101',
                'status' => AssetStatus::Active,
                'purchased_at' => '2024-02-11',
                'purchase_price' => 18500000,
                'vendor' => 'PT Sinar Komputer',
                'serial_number' => 'PF-3A21',
                'warranty_until' => '2027-02-11',
            ],
            [
                'code' => 'AST-0002',
                'name' => 'Proyektor Epson EB-X06',
                'category' => 'Elektronik',
                'location' => 'Ruang 101',
                'status' => AssetStatus::Active,
                'purchased_at' => '2023-08-02',
                'purchase_price' => 7250000,
                'vendor' => 'CV Visi Media',
                'serial_number' => 'EPX-7712',
                'warranty_until' => '2026-08-02',
            ],
            [
                'code' => 'AST-0003',
                'name' => 'Meja Kerja 120 cm',
                'category' => 'Furnitur',
                'location' => 'Ruang 102',
                'status' => AssetStatus::Active,
                'purchased_at' => '2022-05-17',
                'purchase_price' => 2150000,
                'vendor' => 'PT Kayu Jati',
                'serial_number' => null,
                'warranty_until' => null,
            ],
            [
                'code' => 'AST-0004',
                'name' => 'AC Split 1 PK',
                'category' => 'Elektronik',
                'location' => 'Ruang 201',
                'status' => AssetStatus::InRepair,
                'purchased_at' => '2021-11-04',
                'purchase_price' => 4900000,
                'vendor' => 'PT Dingin Sejuk',
                'serial_number' => 'ACS-1902',
                'warranty_until' => '2026-11-04',
            ],
            [
                'code' => 'AST-0005',
                'name' => 'Kursi Ergonomis',
                'category' => 'Furnitur',
                'location' => 'Ruang 102',
                'status' => AssetStatus::OnLoan,
                'purchased_at' => '2023-01-20',
                'purchase_price' => 1750000,
                'vendor' => 'PT Kayu Jati',
                'serial_number' => null,
                'warranty_until' => null,
            ],
            [
                'code' => 'AST-0006',
                'name' => 'Printer Laserjet M404',
                'category' => 'Peralatan Kantor',
                'location' => 'Ruang 101',
                'status' => AssetStatus::Damaged,
                'purchased_at' => '2020-03-09',
                'purchase_price' => 3450000,
                'vendor' => 'PT Sinar Komputer',
                'serial_number' => 'LJ-8814',
                'warranty_until' => '2023-03-09',
            ],
        ];
    }
}
