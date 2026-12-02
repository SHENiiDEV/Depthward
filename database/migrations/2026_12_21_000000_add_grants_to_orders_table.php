<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** What the order delivers, fixed when it is placed (custom orders have no product in the catalogue). */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->json('grants')->nullable()->after('currency');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('grants');
        });
    }
};
