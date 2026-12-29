<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->string('timezone', 40)->default('Asia/Jakarta');
            $table->boolean('auto_close')->default(false);
            // Waktu setempat di lokasi acara, sama seperti starts_at.
            $table->dateTime('closed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['timezone', 'auto_close', 'closed_at']);
        });
    }
};
