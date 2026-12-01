<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->unsignedInteger('crystals')->default(300);
            $t->unsignedInteger('scrolls')->default(10);
            $t->unsignedInteger('runes')->default(0);
            $t->unsignedSmallInteger('energy')->default(120);
            $t->timestamp('energy_at')->nullable();
            $t->timestamp('income_at')->nullable();          // offline income accrues from here
            $t->unsignedSmallInteger('pity')->default(0);       // summons since last legendary
            $t->unsignedInteger('summons_total')->default(0);
            $t->boolean('free_summon_used')->default(false);
        });

        Schema::table('user_heroes', function (Blueprint $t) {
            $t->unsignedBigInteger('exp')->default(0);
            $t->unsignedTinyInteger('skill_level')->default(1);
        });

        Schema::create('items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_hero_id')->nullable()->constrained('user_heroes')->nullOnDelete();
            $t->string('slot', 16);      // weapon, armor, helm, ring
            $t->string('rarity', 16);
            $t->string('stat', 8);       // atk | hp
            $t->unsignedInteger('value');
            $t->unsignedInteger('floor'); // where it dropped
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('items');
        Schema::table('user_heroes', fn (Blueprint $t) => $t->dropColumn(['exp', 'skill_level']));
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['crystals', 'scrolls', 'runes', 'energy', 'energy_at', 'income_at', 'pity', 'summons_total', 'free_summon_used']));
    }
};
