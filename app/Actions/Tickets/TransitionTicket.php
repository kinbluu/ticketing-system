<?php

namespace App\Actions\Tickets;

use App\Actions\Assets\RecordAssetHistory;
use App\Enums\AssetStatus;
use App\Models\Status;
use App\Models\StatusTransition;
use App\Models\Ticket;
use App\Models\User;
use App\Notifications\TicketNotifier;
use Illuminate\Support\Facades\DB;

final class TransitionTicket
{
    public function __construct(
        private readonly RecordAssetHistory $recordAssetHistory,
        private readonly TicketNotifier $notifier,
    ) {}

    public function handle(Ticket $ticket, Status $status, User $actor): void
    {
        DB::transaction(function () use ($ticket, $status, $actor): void {
            $from = $ticket->status;

            $transition = StatusTransition::query()
                ->where('ticket_type_id', $ticket->ticket_type_id)
                ->where('from_status_id', $from->id)
                ->where('to_status_id', $status->id)
                ->first();

            $ticket->forceFill([
                'status_id' => $status->id,
                'resolved_at' => $status->is_closed ? now() : null,
            ])->save();

            activity()
                ->performedOn($ticket)
                ->causedBy($actor)
                ->withProperties(['from' => $from->name, 'to' => $status->name])
                ->log('Status diubah dari '.$from->name.' ke '.$status->name);

            $this->applyAssetStatus($ticket, $transition?->asset_status, $actor);
        });

        $this->notifier->statusChanged($ticket->refresh(), $actor);
    }

    /**
     * Transisi Sarana ikut mengubah status aset yang ditautkan dan mencatat
     * riwayatnya beserta tiket pemicu (AST-04).
     */
    private function applyAssetStatus(Ticket $ticket, ?AssetStatus $assetStatus, User $actor): void
    {
        if ($assetStatus === null) {
            return;
        }

        foreach ($ticket->assets()->get() as $asset) {
            $previous = $asset->status;

            if ($previous === $assetStatus) {
                continue;
            }

            $asset->forceFill(['status' => $assetStatus])->save();

            $this->recordAssetHistory->handle($asset, $actor, [], $ticket, $previous, $assetStatus);

            activity()
                ->performedOn($asset)
                ->causedBy($actor)
                ->withProperties([
                    'from' => $previous->value,
                    'to' => $assetStatus->value,
                    'ticket' => $ticket->code,
                ])
                ->log('Status aset berubah dari '.$previous->label().' ke '.$assetStatus->label());
        }
    }
}
