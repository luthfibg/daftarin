<?php

use App\Http\Controllers\EventController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationUserController;
use App\Models\Event;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware('auth')->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth', 'role:platform_owner'])->group(function () {
    Route::resource('organizations', OrganizationController::class)
        ->only(['index', 'create', 'store', 'edit', 'update']);

    Route::resource('organizations.users', OrganizationUserController::class)
        ->only(['store', 'update'])
        ->scoped();
});

Route::middleware(['auth', 'role:client_admin,usher'])->group(function () {
    Route::get('events', [EventController::class, 'index'])->name('events.index');
    Route::get('events/create', [EventController::class, 'create'])->can('create', Event::class)->name('events.create');
    Route::post('events', [EventController::class, 'store'])->can('create', Event::class)->name('events.store');
    Route::get('events/{event}/edit', [EventController::class, 'edit'])->can('update', 'event')->name('events.edit');
    Route::put('events/{event}', [EventController::class, 'update'])->can('update', 'event')->name('events.update');
    Route::delete('events/{event}', [EventController::class, 'destroy'])->can('delete', 'event')->name('events.destroy');
});

require __DIR__.'/settings.php';
