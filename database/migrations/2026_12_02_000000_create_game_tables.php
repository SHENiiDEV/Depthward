<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedInteger('depth')->default(0);   // deepest cleared floor
            $table->unsignedBigInteger('gold')->default(0);
        });

        Schema::create('user_heroes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('hero_key', 32);
            $table->unsignedSmallInteger('level')->default(1);
            $table->unsignedTinyInteger('stars')->default(0);
            $table->unsignedTinyInteger('slot')->nullable();   // 0-2 front row, 3-5 back row
            $table->timestamps();
            $table->unique(['user_id', 'slot']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_heroes');
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['depth', 'gold']));
    }
};
