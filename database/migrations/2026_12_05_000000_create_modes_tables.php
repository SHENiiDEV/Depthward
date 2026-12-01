<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedInteger('tower_floor')->default(0);
            $table->unsignedInteger('arena_rating')->default(1000);
            $table->unsignedInteger('arena_tokens')->default(0);
            $table->date('arena_day')->nullable();
            $table->unsignedTinyInteger('arena_used')->default(0);
            $table->date('expedition_day')->nullable();
            $table->unsignedTinyInteger('expedition_used')->default(0);
        });

        Schema::create('arena_opponents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name', 40);
            $table->string('emblem', 16);       // faction key used for the crest
            $table->string('style', 16);        // aggressor | defender | faction
            $table->string('bracket', 16);      // weaker | equal | stronger
            $table->unsignedInteger('power');
            $table->json('units');
            $table->boolean('finished')->default(false);
            $table->timestamps();
            $table->index(['user_id', 'finished']);
        });

        Schema::create('daily_quests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('day');
            $table->string('quest', 32);
            $table->unsignedSmallInteger('progress')->default(0);
            $table->boolean('claimed')->default(false);
            $table->timestamps();
            $table->unique(['user_id', 'day', 'quest']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_quests');
        Schema::dropIfExists('arena_opponents');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['tower_floor', 'arena_rating', 'arena_tokens', 'arena_day', 'arena_used', 'expedition_day', 'expedition_used']);
        });
    }
};
