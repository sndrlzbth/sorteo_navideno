<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateWishlistRequest;
use App\Models\Participant;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class WishlistController extends Controller
{
    public function show(string $token): Response
    {
        $participant = Participant::where('token', $token)->firstOrFail();
        $participant->load(['exchange', 'assignedTo']);

        return Inertia::render('wishlist/show', [
            'participant' => $participant,
            'exchange' => $participant->exchange,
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
}
