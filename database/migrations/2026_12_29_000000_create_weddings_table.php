<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weddings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('bride_name', 100);
            $table->string('bride_parents', 200)->nullable();
            $table->string('groom_name', 100);
            $table->string('groom_parents', 200)->nullable();

            // Akad boleh kosong. Waktu adalah jam setempat, zona waktunya ikut acara.
            $table->dateTime('akad_at')->nullable();
            $table->string('akad_place', 200)->nullable();
            $table->string('akad_address', 300)->nullable();
            $table->string('akad_coordinates', 50)->nullable();

            $table->dateTime('reception_at');
            $table->string('reception_place', 200);
            $table->string('reception_address', 300)->nullable();
            $table->string('reception_coordinates', 50)->nullable();

            $table->string('cover_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weddings');
    }
};
