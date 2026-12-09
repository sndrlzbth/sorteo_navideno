<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateWishlistRequest;
use App\Models\Participant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class WishlistController extends Controller
{
    public function show(string $token): Response
    {
        $participant = Participant::where('token', $token)->firstOrFail();
        $participant->load('exchange');

        return Inertia::render('wishlist/show', [
            'participant' => $participant,
            'exchange' => $participant->exchange,
            'canReveal' => $participant->exchange->isDrawn() && ! $participant->hasViewedAssignment(),
            'alreadyViewed' => $participant->hasViewedAssignment(),
        ]);
    }

    public function update(UpdateWishlistRequest $request, string $token): RedirectResponse
    {
        $participant = Participant::where('token', $token)->firstOrFail();

        $participant->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => '¡Gracias! Tu deseo fue guardado.',
        ]);

        return back();
    }

    public function reveal(Request $request, string $token): Response|RedirectResponse
    {
        $participant = Participant::where('token', $token)->firstOrFail();
        $participant->load('exchange');

        $validated = $request->validate([
            'code' => ['required', 'string', 'size:6'],
        ]);

        if (! $participant->exchange->isDrawn()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Todavía no se ha hecho el sorteo.',
            ]);

            return back();
        }

        if ($participant->hasViewedAssignment()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Ya revelaste esta información antes, no se puede volver a mostrar.',
            ]);

            return back();
        }

        if (! hash_equals($participant->access_code ?? '', $validated['code'])) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Código incorrecto.',
            ]);

            return back();
        }

        $participant->assignment_viewed_at = Carbon::now();
        $participant->save();

        $recipient = $participant->assignedTo()->first();

        return Inertia::render('wishlist/show', [
            'participant' => $participant,
            'exchange' => $participant->exchange,
            'canReveal' => false,
            'alreadyViewed' => true,
            'revealed' => [
                'name' => $recipient?->name,
                'wishlist' => $recipient?->wishlist,
            ],
        ]);
    }
}
