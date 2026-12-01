<?php

use App\Http\Controllers\AssetCatalogController;
use App\Http\Controllers\AssetController;
use App\Http\Controllers\AssetPhotoController;
use App\Http\Controllers\AssetScanController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PurchaseItemController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TicketApprovalController;
use App\Http\Controllers\TicketAssetController;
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
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('reports/export', [ReportController::class, 'export'])->name('reports.export');

    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/read', [NotificationController::class, 'read'])->name('notifications.read');

    Route::get('assets/catalog', [AssetCatalogController::class, 'index'])->name('assets.catalog');
    Route::post('assets/catalog/categories', [AssetCatalogController::class, 'storeCategory'])->name('assets.categories.store');
    Route::patch('assets/catalog/categories/{category}', [AssetCatalogController::class, 'updateCategory'])->name('assets.categories.update');
    Route::delete('assets/catalog/categories/{category}', [AssetCatalogController::class, 'destroyCategory'])->name('assets.categories.destroy');
    Route::post('assets/catalog/locations', [AssetCatalogController::class, 'storeLocation'])->name('assets.locations.store');
    Route::patch('assets/catalog/locations/{location}', [AssetCatalogController::class, 'updateLocation'])->name('assets.locations.update');
    Route::delete('assets/catalog/locations/{location}', [AssetCatalogController::class, 'destroyLocation'])->name('assets.locations.destroy');

    Route::get('assets/scan', [AssetController::class, 'scan'])->name('assets.scan');
    Route::get('assets/lookup', [AssetScanController::class, 'lookup'])->name('assets.lookup');

    Route::get('assets', [AssetController::class, 'index'])->name('assets.index');
    Route::get('assets/create', [AssetController::class, 'create'])->name('assets.create');
    Route::post('assets', [AssetController::class, 'store'])->name('assets.store');
    Route::get('assets/{asset:code}', [AssetController::class, 'show'])->name('assets.show');
    Route::get('assets/{asset:code}/edit', [AssetController::class, 'edit'])->name('assets.edit');
    Route::patch('assets/{asset:code}', [AssetController::class, 'update'])->name('assets.update');
    Route::delete('assets/{asset:code}', [AssetController::class, 'destroy'])->name('assets.destroy');
    Route::get('assets/{asset:code}/photo', [AssetPhotoController::class, 'show'])->name('assets.photo');
    Route::get('assets/{asset:code}/qr', [AssetController::class, 'qr'])->name('assets.qr');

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
    Route::post('tickets/{ticket:code}/approval', [TicketApprovalController::class, 'update'])->name('tickets.approval.update');
    Route::post('tickets/{ticket:code}/items/{item}/convert', [PurchaseItemController::class, 'convert'])->name('tickets.items.convert');

    Route::post('tickets/{ticket:code}/assets', [TicketAssetController::class, 'store'])->name('tickets.assets.store');
    Route::delete('tickets/{ticket:code}/assets/{asset:code}', [TicketAssetController::class, 'destroy'])->name('tickets.assets.destroy');
    Route::post('tickets/{ticket:code}/attachments', [TicketAttachmentController::class, 'store'])->name('tickets.attachments.store');
    Route::get('tickets/{ticket:code}/attachments/{media}', [TicketAttachmentController::class, 'download'])->name('tickets.attachments.download');
});

require __DIR__.'/settings.php';
