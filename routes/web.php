<?php

use App\Http\Controllers\ExchangeController;
use App\Http\Controllers\ExclusionController;
use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\WishlistController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [ExchangeController::class, 'index'])->name('dashboard');

    Route::post('exchanges', [ExchangeController::class, 'store'])->name('exchanges.store');
    Route::get('exchanges/{exchange}', [ExchangeController::class, 'show'])->name('exchanges.show');
    Route::put('exchanges/{exchange}', [ExchangeController::class, 'update'])->name('exchanges.update');
    Route::delete('exchanges/{exchange}', [ExchangeController::class, 'destroy'])->name('exchanges.destroy');
    Route::post('exchanges/{exchange}/draw', [ExchangeController::class, 'draw'])->name('exchanges.draw');
    Route::post('exchanges/{exchange}/reset-draw', [ExchangeController::class, 'resetDraw'])->name('exchanges.reset-draw');

    Route::post('exchanges/{exchange}/participants', [ParticipantController::class, 'store'])->name('participants.store');
    Route::put('participants/{participant}', [ParticipantController::class, 'update'])->name('participants.update');
    Route::delete('participants/{participant}', [ParticipantController::class, 'destroy'])->name('participants.destroy');
    Route::post('participants/{participant}/reset-access', [ParticipantController::class, 'resetAccess'])->name('participants.reset-access');

    Route::post('exchanges/{exchange}/exclusions', [ExclusionController::class, 'store'])->name('exclusions.store');
    Route::delete('exclusions/{exclusion}', [ExclusionController::class, 'destroy'])->name('exclusions.destroy');
});

Route::get('i/{token}', [WishlistController::class, 'show'])->name('wishlist.show');
Route::put('i/{token}', [WishlistController::class, 'update'])->name('wishlist.update');
Route::post('i/{token}', [WishlistController::class, 'reveal'])->name('wishlist.reveal');

require __DIR__.'/settings.php';
