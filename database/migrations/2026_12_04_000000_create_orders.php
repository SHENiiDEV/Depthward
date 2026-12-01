<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('product', 32);
            $t->unsignedInteger('amount');          // cents
            $t->char('currency', 3);
            $t->string('status', 16)->default('pending'); // pending, paid, failed, refunded
            $t->string('gateway', 16);
            $t->string('gateway_id', 64)->nullable();
            $t->timestamp('paid_at')->nullable();
            $t->timestamps();
            $t->index(['user_id', 'status']);
            $t->unique(['gateway', 'gateway_id']);
        });

        Schema::table('users', function (Blueprint $t) {
            $t->timestamp('premium_until')->nullable();
            $t->timestamp('daily_claimed_at')->nullable();
            $t->unsignedSmallInteger('defeats_streak')->default(0);
            $t->timestamp('offer_dismissed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['premium_until', 'daily_claimed_at', 'defeats_streak', 'offer_dismissed_at']));
        Schema::dropIfExists('orders');
    }
};
