<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedInteger('abyss_shards')->default(0);
            $table->unsignedInteger('rebirths')->default(0);
            $table->unsignedInteger('max_depth')->default(0);     // best depth over all descents
            $table->json('abyss_upgrades')->nullable();           // {key: level}
        });

        Schema::create('season_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('season');
            $table->unsignedInteger('points')->default(0);
            $table->boolean('premium')->default(false);
            $table->unsignedInteger('best_depth')->default(0);    // seasonal depth ranking
            $table->json('claimed')->nullable();                  // ["free:3", "premium:3", ...]
            $table->timestamps();
            $table->unique(['user_id', 'season']);
            $table->index(['season', 'best_depth']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('season_progress');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn(['abyss_shards', 'rebirths', 'max_depth', 'abyss_upgrades']));
    }
};
