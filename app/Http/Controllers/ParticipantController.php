<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreParticipantRequest;
use App\Http\Requests\UpdateParticipantRequest;
use App\Models\Exchange;
use App\Models\Participant;
use App\Services\DrawService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ParticipantController extends Controller
{
    public function store(StoreParticipantRequest $request, Exchange $exchange, DrawService $drawService): RedirectResponse
    {
        $this->authorize('update', $exchange);

        $wasDrawn = $exchange->isDrawn();

        $exchange->participants()->create($request->validated());

        if ($wasDrawn) {
            $drawService->reset($exchange);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $wasDrawn
                ? 'Participante agregado. El sorteo se reinició, tendrás que volver a correrlo.'
                : 'Participante agregado.',
        ]);

        return back();
    }

    public function update(UpdateParticipantRequest $request, Participant $participant): RedirectResponse
    {
        $this->authorize('update', $participant->exchange);

        $participant->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Participante actualizado.',
        ]);

        return back();
    }

    public function destroy(Participant $participant, DrawService $drawService): RedirectResponse
    {
        $exchange = $participant->exchange;

        $this->authorize('update', $exchange);

        $wasDrawn = $exchange->isDrawn();

        $participant->delete();

        if ($wasDrawn) {
            $drawService->reset($exchange);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $wasDrawn
                ? 'Participante eliminado. El sorteo se reinició, tendrás que volver a correrlo.'
                : 'Participante eliminado.',
        ]);

        return back();
    }

    public function resetAccess(Participant $participant, DrawService $drawService): RedirectResponse
    {
        $exchange = $participant->exchange;

        $this->authorize('update', $exchange);

        if (! $exchange->isDrawn()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Todavía no se ha hecho el sorteo.',
            ]);

            return back();
        }

        $drawService->resetAccess($participant);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Se generó un código nuevo para {$participant->name}.",
        ]);

        return back();
    }
}
