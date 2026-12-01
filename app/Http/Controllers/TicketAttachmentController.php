<?php

namespace App\Http\Controllers;

use App\Http\Requests\Tickets\StoreTicketAttachmentRequest;
use App\Models\Ticket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Symfony\Component\HttpFoundation\Response;

class TicketAttachmentController extends Controller
{
    public function store(StoreTicketAttachmentRequest $request, Ticket $ticket): RedirectResponse
    {
        $files = (array) $request->file('attachments', []);
        $names = [];

        foreach ($files as $file) {
            $media = $ticket->addMedia($file)
                ->usingFileName($file->getClientOriginalName())
                ->toMediaCollection('attachments', 'local');

            $names[] = $media->file_name;
        }

        activity()
            ->performedOn($ticket)
            ->causedBy($request->user())
            ->withProperties(['files' => $names])
            ->log('Lampiran ditambahkan');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lampiran tersimpan.']);

        return back();
    }

    public function download(Request $request, Ticket $ticket, Media $media): Response
    {
        Gate::authorize('view', $ticket);

        abort_unless(
            $media->model_type === $ticket->getMorphClass()
            && $media->model_id === $ticket->id
            && $media->collection_name === 'attachments',
            404,
        );

        return Storage::disk($media->disk)->download($media->getPathRelativeToRoot(), $media->file_name);
    }
}
