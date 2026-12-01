<?php

namespace App\Http\Controllers;

use App\Actions\Assets\RecordAssetHistory;
use App\Enums\AssetStatus;
use App\Http\Requests\Tickets\ConvertPurchaseItemRequest;
use App\Models\Asset;
use App\Models\Ticket;
use App\Models\TicketPurchaseItem;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class PurchaseItemController extends Controller
{
    /**
     * Mengubah item Purchase yang sudah diterima menjadi aset (PUR-02).
     */
    public function convert(
        ConvertPurchaseItemRequest $request,
        Ticket $ticket,
        TicketPurchaseItem $item,
        RecordAssetHistory $recordAssetHistory,
    ): RedirectResponse {
        abort_unless($item->ticket_id === $ticket->id, 404);

        $asset = Asset::query()->create([
            'code' => strtoupper($request->string('code')->value()),
            'name' => $item->name,
            'asset_category_id' => $request->integer('asset_category_id'),
            'location_id' => $request->filled('location_id') ? $request->integer('location_id') : null,
            'holder_user_id' => $request->filled('holder_user_id') ? $request->integer('holder_user_id') : null,
            'status' => AssetStatus::Active,
            'purchased_at' => ($ticket->resolved_at ?? now())->toDateString(),
            'purchase_price' => $item->unit_price,
            'vendor' => $item->vendor,
            'ticket_purchase_item_id' => $item->id,
        ]);

        $recordAssetHistory->handle($asset, $request->user(), [], $ticket);

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->withProperties(['asset' => $asset->code, 'item' => $item->name])
            ->log('Item dikonversi menjadi aset '.$asset->code);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Aset '.$asset->code.' dibuat dari item ini.']);

        return to_route('assets.show', $asset->code);
    }
}
