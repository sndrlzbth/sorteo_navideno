<?php

namespace App\Http\Controllers;

use App\Models\Exchange;
use App\Models\Exclusion;
use App\Services\DrawService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ExclusionController extends Controller
{
    public function store(Request $request, Exchange $exchange, DrawService $drawService): RedirectResponse
    {
        $this->authorize('update', $exchange);

        $validated = $request->validate([
            'participant_one_id' => [
                'required',
                'different:participant_two_id',
                Rule::exists('participants', 'id')->where('exchange_id', $exchange->id),
            ],
            'participant_two_id' => [
                'required',
                Rule::exists('participants', 'id')->where('exchange_id', $exchange->id),
            ],
        ]);

        [$one, $two] = [
            min($validated['participant_one_id'], $validated['participant_two_id']),
            max($validated['participant_one_id'], $validated['participant_two_id']),
        ];

        $exchange->exclusions()->firstOrCreate([
            'participant_one_id' => $one,
            'participant_two_id' => $two,
        ]);

        $wasDrawn = $exchange->isDrawn();

        if ($wasDrawn) {
            $drawService->reset($exchange);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $wasDrawn
                ? 'Restricción agregada. El sorteo se reinició, tendrás que volver a correrlo.'
                : 'Restricción agregada.',
        ]);

        return back();
    }

    public function destroy(Exclusion $exclusion, DrawService $drawService): RedirectResponse
    {
        $exchange = $exclusion->exchange;

        $this->authorize('update', $exchange);

        $wasDrawn = $exchange->isDrawn();

        $exclusion->delete();

        if ($wasDrawn) {
            $drawService->reset($exchange);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Restricción eliminada.',
        ]);

        return back();
    }
}
