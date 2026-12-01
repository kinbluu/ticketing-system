<?php

namespace Database\Seeders;

use App\Enums\AssetStatus;
use App\Models\Division;
use App\Models\Status;
use App\Models\StatusTransition;
use App\Models\Team;
use App\Models\TicketType;
use Illuminate\Database\Seeder;

class TicketTypeSeeder extends Seeder
{
    /**
     * Konfigurasi awal Ticket Type: status, transisi, dan field khusus.
     */
    public function run(): void
    {
        $teams = Team::query()->pluck('id', 'name');

        foreach ($this->types() as $definition) {
            $type = TicketType::query()->updateOrCreate(
                ['slug' => $definition['slug']],
                [
                    'name' => $definition['name'],
                    'code_prefix' => $definition['code_prefix'],
                    'default_team_id' => $teams[$definition['default_team']] ?? null,
                    'requires_approval' => $definition['requires_approval'],
                    'is_active' => true,
                ],
            );

            $this->seedStatuses($type, $definition['statuses']);
            $this->seedTransitions($type, $definition['transitions']);
            $this->seedFields($type, $definition['fields']);
            $this->seedApprovalSteps($type, $definition['approval_steps']);
        }
    }

    /**
     * @param  array<int, array{name: string, color: string, initial: bool, closed: bool}>  $statuses
     */
    private function seedStatuses(TicketType $type, array $statuses): void
    {
        foreach ($statuses as $position => $status) {
            Status::query()->updateOrCreate(
                ['ticket_type_id' => $type->id, 'name' => $status['name']],
                [
                    'color' => $status['color'],
                    'is_initial' => $status['initial'],
                    'is_closed' => $status['closed'],
                    'sort_order' => $position + 1,
                ],
            );
        }
    }

    /**
     * @param  array<int, array{0: string, 1: string, 2?: string|null}>  $transitions
     */
    private function seedTransitions(TicketType $type, array $transitions): void
    {
        $statuses = $type->statuses()->pluck('id', 'name');

        $type->transitions()->delete();

        foreach ($transitions as $transition) {
            $fromId = $statuses[$transition[0]] ?? null;
            $toId = $statuses[$transition[1]] ?? null;

            if ($fromId === null || $toId === null) {
                continue;
            }

            StatusTransition::query()->updateOrCreate(
                [
                    'ticket_type_id' => $type->id,
                    'from_status_id' => $fromId,
                    'to_status_id' => $toId,
                ],
                ['asset_status' => $transition[2] ?? null],
            );
        }
    }

    /**
     * @param  array<int, array{key: string, label: string, input_type: string, required: bool, options: array<int, string>|null}>  $fields
     */
    private function seedFields(TicketType $type, array $fields): void
    {
        $type->fields()->whereNotIn('key', array_column($fields, 'key'))->delete();

        foreach ($fields as $position => $field) {
            $type->fields()->updateOrCreate(
                ['key' => $field['key']],
                [
                    'label' => $field['label'],
                    'input_type' => $field['input_type'],
                    'is_required' => $field['required'],
                    'options' => $field['options'],
                    'sort_order' => $position + 1,
                ],
            );
        }
    }

    /**
     * @param  array<int, string|null>  $steps  Divisi penentu tiap langkah; null berarti dari relasi requester.
     */
    private function seedApprovalSteps(TicketType $type, array $steps): void
    {
        $type->approvalSteps()->delete();

        $divisions = Division::query()->pluck('id', 'name');

        foreach ($steps as $position => $division) {
            $type->approvalSteps()->create([
                'sequence' => $position + 1,
                'division_id' => $division === null ? null : ($divisions[$division] ?? null),
            ]);
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function types(): array
    {
        return [
            [
                'name' => 'Bug / Issue',
                'slug' => 'bug',
                'code_prefix' => 'BUG',
                'default_team' => 'Dukungan TI',
                'requires_approval' => false,
                'approval_steps' => [],
                'statuses' => [
                    ['name' => 'Open', 'color' => 'muted', 'initial' => true, 'closed' => false],
                    ['name' => 'In Progress', 'color' => 'info', 'initial' => false, 'closed' => false],
                    ['name' => 'Pending', 'color' => 'warning', 'initial' => false, 'closed' => false],
                    ['name' => 'Resolved', 'color' => 'success', 'initial' => false, 'closed' => false],
                    ['name' => 'Closed', 'color' => 'muted', 'initial' => false, 'closed' => true],
                ],
                'transitions' => [
                    ['Open', 'In Progress'],
                    ['In Progress', 'Pending'],
                    ['Pending', 'Resolved'],
                    ['Resolved', 'Closed'],
                ],
                'fields' => [
                    ['key' => 'severity', 'label' => 'Severity', 'input_type' => 'select', 'required' => true, 'options' => ['Rendah', 'Sedang', 'Tinggi', 'Kritis']],
                    ['key' => 'steps', 'label' => 'Langkah reproduksi', 'input_type' => 'textarea', 'required' => true, 'options' => null],
                    ['key' => 'environment', 'label' => 'Environment atau versi', 'input_type' => 'text', 'required' => true, 'options' => null],
                ],
            ],
            [
                'name' => 'Sarana & Prasarana',
                'slug' => 'sarana',
                'code_prefix' => 'FAC',
                'default_team' => 'Fasilitas',
                'requires_approval' => false,
                'approval_steps' => [],
                'statuses' => [
                    ['name' => 'Dilaporkan', 'color' => 'muted', 'initial' => true, 'closed' => false],
                    ['name' => 'Diverifikasi', 'color' => 'info', 'initial' => false, 'closed' => false],
                    ['name' => 'Dikerjakan', 'color' => 'info', 'initial' => false, 'closed' => false],
                    ['name' => 'Selesai', 'color' => 'success', 'initial' => false, 'closed' => true],
                ],
                'transitions' => [
                    ['Dilaporkan', 'Diverifikasi'],
                    ['Diverifikasi', 'Dikerjakan', AssetStatus::InRepair->value],
                    ['Dikerjakan', 'Selesai', AssetStatus::Active->value],
                ],
                'fields' => [
                    ['key' => 'condition', 'label' => 'Kondisi', 'input_type' => 'select', 'required' => true, 'options' => ['Rusak ringan', 'Rusak berat', 'Tidak berfungsi']],
                ],
            ],
            [
                'name' => 'Purchase',
                'slug' => 'purchase',
                'code_prefix' => 'PUR',
                'default_team' => 'Pengadaan',
                'requires_approval' => true,
                'approval_steps' => [null, 'Umum', 'Keuangan'],
                'statuses' => [
                    ['name' => 'Diajukan', 'color' => 'muted', 'initial' => true, 'closed' => false],
                    ['name' => 'Approval', 'color' => 'warning', 'initial' => false, 'closed' => false],
                    ['name' => 'Pembelian', 'color' => 'info', 'initial' => false, 'closed' => false],
                    ['name' => 'Diterima', 'color' => 'success', 'initial' => false, 'closed' => true],
                    ['name' => 'Ditolak', 'color' => 'danger', 'initial' => false, 'closed' => true],
                ],
                'transitions' => [
                    ['Diajukan', 'Approval'],
                    ['Approval', 'Pembelian'],
                    ['Approval', 'Ditolak'],
                    ['Pembelian', 'Diterima'],
                ],
                'fields' => [
                    ['key' => 'reason', 'label' => 'Alasan pembelian', 'input_type' => 'textarea', 'required' => true, 'options' => null],
                ],
            ],
        ];
    }
}
