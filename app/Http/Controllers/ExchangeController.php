<?php

namespace App\Http\Controllers;

use App\Exceptions\UnsolvableDrawException;
use App\Http\Requests\StoreExchangeRequest;
use App\Http\Requests\UpdateExchangeRequest;
use App\Models\Exchange;
use App\Services\DrawService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ExchangeController extends Controller
{
    public function index(): Response
    {
        $exchanges = Auth::user()
            ->exchanges()
            ->withCount('participants')
            ->latest('event_date')
            ->get();

        return Inertia::render('dashboard', [
            'exchanges' => $exchanges,
        ]);
    }

    public function store(StoreExchangeRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $exchange = Auth::user()->exchanges()->create(
            collect($data)->except('host_phone')->all()
        );

        if ($exchange->host_participates) {
            $exchange->participants()->create([
                'name' => Auth::user()->name,
                'phone' => $data['host_phone'] ?? '',
                'is_host' => true,
            ]);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Intercambio creado. Ahora agrega a los demás participantes.',
        ]);

        return to_route('exchanges.show', $exchange);
    }

    public function show(Exchange $exchange): Response
    {
        $this->authorize('view', $exchange);

        $exchange->load([
            'participants' => fn ($query) => $query->orderByDesc('is_host')->orderBy('name'),
            'participants.assignedTo',
            'exclusions.participantOne',
            'exclusions.participantTwo',
        ]);

        if ($exchange->host_participates) {
            foreach ($exchange->participants as $participant) {
                if (! $participant->is_host) {
                    $participant->setRelation('assignedTo', null);
                }
            }
        }

        return Inertia::render('exchanges/show', [
            'exchange' => $exchange,
        ]);
    }

    public function update(UpdateExchangeRequest $request, Exchange $exchange): RedirectResponse
    {
        $this->authorize('update', $exchange);

        $exchange->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Datos del intercambio actualizados.',
        ]);

        return back();
    }

    public function destroy(Exchange $exchange): RedirectResponse
    {
        $this->authorize('delete', $exchange);

        $exchange->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Intercambio eliminado.',
        ]);

        return to_route('dashboard');
    }

    public function draw(Exchange $exchange, DrawService $drawService): RedirectResponse
    {
        $this->authorize('update', $exchange);

        try {
            $drawService->draw($exchange);
        } catch (UnsolvableDrawException $e) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);

            return back();
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => '¡Sorteo realizado! Ya puedes avisarle a cada participante.',
        ]);

        return back();
    }

    public function resetDraw(Exchange $exchange, DrawService $drawService): RedirectResponse
    {
        $this->authorize('update', $exchange);

        $drawService->reset($exchange);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sorteo reiniciado.',
        ]);

        return back();
    }
}
