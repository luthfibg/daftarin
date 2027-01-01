<?php

use App\Http\Controllers\CheckInController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DisplayController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\EventSettingsController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\GuestImportController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationUserController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\WeddingController;
use App\Http\Controllers\WeddingPhotoController;
use App\Models\Event;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::get('u/{guest:code}', [InvitationController::class, 'show'])
    ->middleware('throttle:60,1')
    ->name('invitations.show');

// Hitungan batas dipisah dari halaman undangan.
Route::get('u/{guest:code}/cover', [InvitationController::class, 'cover'])
    ->middleware('throttle:60,1,cover')
    ->name('invitations.cover');
// Batasnya longgar karena tamu di lokasi acara bisa berbagi satu alamat IP.
Route::get('u/{guest:code}/photos/{photo}', [InvitationController::class, 'photo'])
    ->middleware('throttle:240,1,photos')
    ->name('invitations.photo');

Route::post('pesan', [InquiryController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('inquiries.store');

Route::middleware(['auth', 'role:platform_owner'])->group(function () {
    Route::get('pesan', [InquiryController::class, 'index'])->name('inquiries.index');
    Route::patch('pesan/{inquiry}', [InquiryController::class, 'update'])->name('inquiries.update');
});

Route::middleware('auth')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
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

Route::middleware(['auth', 'role:client_admin,usher'])
    ->prefix('events/{event}/guests')
    ->name('events.guests.')
    ->scopeBindings()
    ->group(function () {
        Route::get('/', [GuestController::class, 'index'])->can('view', 'event')->name('index');

        Route::middleware(['can:update,event', 'event.open'])->group(function () {
            Route::get('create', [GuestController::class, 'create'])->name('create');
            Route::post('/', [GuestController::class, 'store'])->name('store');
            Route::get('import', [GuestImportController::class, 'show'])->name('upload');
            Route::get('import/template', [GuestImportController::class, 'template'])->name('template');
            Route::post('import', [GuestImportController::class, 'store'])->name('process');
            Route::get('{guest}/edit', [GuestController::class, 'edit'])->name('edit');
            Route::put('{guest}', [GuestController::class, 'update'])->name('update');
            Route::delete('{guest}', [GuestController::class, 'destroy'])->name('destroy');
        });
    });

Route::middleware(['auth', 'role:client_admin,usher'])
    ->prefix('events/{event}/checkin')
    ->name('events.checkin.')
    ->scopeBindings()
    ->group(function () {
        Route::middleware('can:view,event')->group(function () {
            Route::get('/', [CheckInController::class, 'index'])->name('index');
            Route::get('download', [CheckInController::class, 'download'])->name('download');
            Route::post('walk-in', [CheckInController::class, 'walkIn'])->middleware('event.open')->name('walkin');
            Route::post('scan', [CheckInController::class, 'scan'])->middleware('event.open')->name('scan');
            Route::post('{guest}', [CheckInController::class, 'store'])->middleware('event.open')->name('store');
        });

        Route::delete('{guest}', [CheckInController::class, 'destroy'])->can('update', 'event')->middleware('event.open')->name('destroy');
    });

Route::middleware(['auth', 'role:client_admin,usher', 'can:update,event'])
    ->prefix('events/{event}')
    ->name('events.')
    ->group(function () {
        Route::get('settings', [EventSettingsController::class, 'edit'])->name('settings.edit');
        Route::put('settings', [EventSettingsController::class, 'update'])->middleware('event.open')->name('settings.update');
        Route::post('close', [EventSettingsController::class, 'close'])->name('close');
        Route::post('reopen', [EventSettingsController::class, 'reopen'])->name('reopen');
        Route::get('wedding', [WeddingController::class, 'edit'])->name('wedding.edit');
        Route::post('wedding', [WeddingController::class, 'update'])->name('wedding.update');
        Route::get('wedding/cover', [WeddingController::class, 'cover'])->name('wedding.cover');
        Route::post('wedding/photos', [WeddingPhotoController::class, 'store'])->name('wedding.photos.store');
        Route::get('wedding/photos/{photo}', [WeddingPhotoController::class, 'show'])->name('wedding.photos.show');
        Route::delete('wedding/photos/{photo}', [WeddingPhotoController::class, 'destroy'])->name('wedding.photos.destroy');
    });

Route::get('events/{event}/report', ReportController::class)
    ->middleware(['auth', 'role:client_admin,usher'])
    ->can('view', 'event')
    ->name('events.report');

Route::middleware(['auth', 'role:client_admin,usher', 'can:view,event'])
    ->prefix('events/{event}/display')
    ->name('events.')
    ->group(function () {
        Route::get('/', [DisplayController::class, 'show'])->name('display');
        Route::get('cover', [DisplayController::class, 'cover'])->name('display.cover');
    });

require __DIR__.'/settings.php';
