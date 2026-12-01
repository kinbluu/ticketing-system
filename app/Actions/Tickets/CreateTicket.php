<?php

namespace App\Actions\Tickets;

use App\Actions\Approvals\StartTicketApprovals;
use App\Enums\TicketPriority;
use App\Models\SlaTarget;
use App\Models\Status;
use App\Models\StatusTransition;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Models\User;
use App\Notifications\TicketNotifier;
use Carbon\CarbonInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CreateTicket
{
    public function __construct(
        private readonly StartTicketApprovals $startTicketApprovals,
        private readonly TicketNotifier $notifier,
    ) {}

    /**
     * @param  array{title: string, description: string, priority: TicketPriority, due_at: CarbonInterface|null, data: array<string, mixed>}  $attributes
     * @param  array<int, UploadedFile>  $attachments
     */
    public function handle(User $requester, TicketType $type, array $attributes, array $attachments = []): Ticket
    {
        $ticket = DB::transaction(function () use ($requester, $type, $attributes, $attachments): Ticket {
            $type = TicketType::query()->lockForUpdate()->findOrFail($type->id);
            $status = $type->initialStatus();

            if ($status === null) {
                throw ValidationException::withMessages([
                    'ticket_type_id' => 'Ticket Type ini belum memiliki status awal.',
                ]);
            }

            $ticket = Ticket::query()->create([
                'code' => $this->nextCode($type),
                'ticket_type_id' => $type->id,
                'requester_id' => $requester->id,
                'team_id' => $type->default_team_id,
                'status_id' => $status->id,
                'title' => $attributes['title'],
                'description' => $attributes['description'],
                'priority' => $attributes['priority'],
                'due_at' => $attributes['due_at'] ?? $this->dueAtFor($attributes['priority']),
                'data' => $attributes['data'] === [] ? null : $attributes['data'],
            ]);

            foreach ($attachments as $file) {
                $ticket->addMedia($file)
                    ->usingFileName($file->getClientOriginalName())
                    ->toMediaCollection('attachments', 'local');
            }

            activity()
                ->performedOn($ticket)
                ->causedBy($requester)
                ->withProperties(['status' => $status->name])
                ->log('Tiket dibuat dengan status '.$status->name);

            $this->startApprovals($ticket, $type, $status, $requester);

            return $ticket;
        });

        $this->notifier->created($ticket);

        if ($ticket->type->requires_approval) {
            $this->notifier->approvalRequested($ticket->refresh());
        }

        return $ticket;
    }

    /**
     * Tenggat awal mengikuti target penyelesaian prioritas pada tabel SLA (SLA-01).
     */
    private function dueAtFor(TicketPriority $priority): ?CarbonInterface
    {
        $minutes = SlaTarget::query()
            ->where('priority', $priority->value)
            ->value('resolution_minutes');

        return $minutes === null ? null : now()->addMinutes((int) $minutes);
    }

    /**
     * Tiket yang jenisnya membutuhkan persetujuan langsung masuk ke status
     * lanjutan berikutnya lalu membentuk baris approval (APR-01).
     */
    private function startApprovals(Ticket $ticket, TicketType $type, Status $status, User $requester): void
    {
        if (! $type->requires_approval) {
            return;
        }

        $targetId = StatusTransition::query()
            ->where('ticket_type_id', $type->id)
            ->where('from_status_id', $status->id)
            ->orderBy('id')
            ->value('to_status_id');

        $target = $targetId === null ? null : Status::query()->whereKey($targetId)->first();

        if ($target instanceof Status) {
            $ticket->forceFill(['status_id' => $target->id])->save();

            activity()
                ->performedOn($ticket)
                ->causedBy($requester)
                ->withProperties(['from' => $status->name, 'to' => $target->name])
                ->log('Status diubah dari '.$status->name.' ke '.$target->name);
        }

        $this->startTicketApprovals->handle($ticket->refresh());
    }

    private function nextCode(TicketType $type): string
    {
        $prefix = $type->code_prefix.'-';

        $codes = Ticket::query()
            ->where('ticket_type_id', $type->id)
            ->where('code', 'like', $prefix.'%')
            ->pluck('code');

        $highest = 0;

        foreach ($codes as $code) {
            $highest = max($highest, (int) substr((string) $code, strlen($prefix)));
        }

        return $prefix.str_pad((string) ($highest + 1), 4, '0', STR_PAD_LEFT);
    }
}
