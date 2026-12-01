<?php

namespace App\Http\Controllers\Settings;

use App\Enums\TicketPriority;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\SlaTargetRequest;
use App\Models\SlaTarget;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SlaTargetController extends Controller
{
    public function edit(): Response
    {
        Gate::authorize('viewAny', SlaTarget::class);

        $targets = SlaTarget::query()->get()->keyBy(fn (SlaTarget $target): string => $target->priority->value);

        return Inertia::render('settings/sla', [
            'targets' => array_map(function (TicketPriority $priority) use ($targets): array {
                $target = $targets->get($priority->value);

                return [
                    'priority' => $priority->value,
                    'label' => $priority->label(),
                    'response_minutes' => $target instanceof SlaTarget ? $target->response_minutes : 0,
                    'resolution_minutes' => $target instanceof SlaTarget ? $target->resolution_minutes : 0,
                ];
            }, TicketPriority::cases()),
        ]);
    }

    public function update(SlaTargetRequest $request): RedirectResponse
    {
        foreach ((array) $request->input('targets', []) as $target) {
            SlaTarget::query()->updateOrCreate(
                ['priority' => $target['priority']],
                [
                    'response_minutes' => (int) $target['response_minutes'],
                    'resolution_minutes' => (int) $target['resolution_minutes'],
                ],
            );
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Target SLA tersimpan.']);

        return back();
    }
}
