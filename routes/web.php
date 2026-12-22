<?php

use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationUserController;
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

require __DIR__.'/settings.php';
