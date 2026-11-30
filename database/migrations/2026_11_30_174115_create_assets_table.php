<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('assets', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name');
            $table->foreignId('asset_category_id')->constrained()->restrictOnDelete();
            $table->foreignId('location_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('holder_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('holder_division_id')->nullable()->constrained('divisions')->nullOnDelete();
            $table->string('status', 32)->default('active');
            $table->date('purchased_at')->nullable();
            $table->decimal('purchase_price', 15, 2)->nullable();
            $table->string('vendor')->nullable();
            $table->string('serial_number')->nullable();
            $table->date('warranty_until')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('ticket_purchase_item_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'asset_category_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assets');
    }
};
