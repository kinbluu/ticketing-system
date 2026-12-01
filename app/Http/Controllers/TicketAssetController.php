<?php

namespace App\Http\Controllers;

use App\Http\Requests\Tickets\LinkTicketAssetRequest;
use App\Models\Asset;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class TicketAssetController extends Controller
{
    public function store(LinkTicketAssetRequest $request, Ticket $ticket): RedirectResponse
    {
        $asset = Asset::query()->findOrFail($request->integer('asset_id'));

        $ticket->assets()->syncWithoutDetaching([$asset->id]);

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->withProperties(['asset' => $asset->code])
            ->log('Aset terkait ditautkan');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Aset '.$asset->code.' ditautkan.']);

        return back();
    }

    public function destroy(Ticket $ticket, Asset $asset): RedirectResponse
    {
        Gate::authorize('link', $ticket);

        $ticket->assets()->detach($asset->id);

        activity()
            ->performedOn($ticket)
            ->causedBy(request()->user())
            ->withProperties(['asset' => $asset->code])
            ->log('Aset terkait dilepas');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tautan aset dilepas.']);

        return back();
    }
}
