<?php

use App\Http\Controllers\TicketAssignmentController;
use App\Http\Controllers\TicketAttachmentController;
use App\Http\Controllers\TicketCommentController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\TicketParentController;
use App\Http\Controllers\TicketStatusController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route(Auth::check() ? 'dashboard' : 'login'))->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('tickets', [TicketController::class, 'index'])->name('tickets.index');
    Route::get('tickets/mine', [TicketController::class, 'mine'])->name('tickets.mine');
    Route::get('tickets/create', [TicketController::class, 'create'])->name('tickets.create');
    Route::post('tickets', [TicketController::class, 'store'])->name('tickets.store');
    Route::get('tickets/{ticket:code}', [TicketController::class, 'show'])->name('tickets.show');
    Route::get('tickets/{ticket:code}/edit', [TicketController::class, 'edit'])->name('tickets.edit');
    Route::patch('tickets/{ticket:code}', [TicketController::class, 'update'])->name('tickets.update');
    Route::delete('tickets/{ticket:code}', [TicketController::class, 'destroy'])->name('tickets.destroy');

    Route::patch('tickets/{ticket:code}/status', [TicketStatusController::class, 'update'])->name('tickets.status');
    Route::patch('tickets/{ticket:code}/assignment', [TicketAssignmentController::class, 'update'])->name('tickets.assignment');
    Route::post('tickets/{ticket:code}/replies', [TicketCommentController::class, 'store'])->name('tickets.reply');
    Route::post('tickets/{ticket:code}/parent', [TicketParentController::class, 'store'])->name('tickets.parent.store');
    Route::delete('tickets/{ticket:code}/parent', [TicketParentController::class, 'destroy'])->name('tickets.parent.destroy');
    Route::post('tickets/{ticket:code}/attachments', [TicketAttachmentController::class, 'store'])->name('tickets.attachments.store');
    Route::get('tickets/{ticket:code}/attachments/{media}', [TicketAttachmentController::class, 'download'])->name('tickets.attachments.download');
});

require __DIR__.'/settings.php';
