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
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 32)->default('requester')->after('email')->index();
            $table->foreignId('division_id')->nullable()->after('role')->constrained()->nullOnDelete();
            $table->foreignId('team_id')->nullable()->after('division_id')->constrained()->nullOnDelete();
            $table->foreignId('supervisor_id')->nullable()->after('team_id')->constrained('users')->nullOnDelete();
            $table->boolean('is_active')->default(true)->after('supervisor_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('supervisor_id');
            $table->dropConstrainedForeignId('team_id');
            $table->dropConstrainedForeignId('division_id');
            $table->dropIndex(['role']);
            $table->dropColumn(['role', 'is_active']);
        });
    }
};
