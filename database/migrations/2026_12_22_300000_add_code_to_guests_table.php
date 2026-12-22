<?php

use App\Models\Guest;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('guests', function (Blueprint $table) {
            $table->string('code', 10)->nullable()->unique()->after('event_id');
        });

        // Tamu yang sudah ada juga diberi kode.
        DB::table('guests')->select('id')->lazyById()->each(function (object $guest) {
            DB::table('guests')->where('id', $guest->id)->update(['code' => Guest::newCode()]);
        });
    }

    public function down(): void
    {
        Schema::table('guests', function (Blueprint $table) {
            $table->dropUnique(['code']);
            $table->dropColumn('code');
        });
    }
};
