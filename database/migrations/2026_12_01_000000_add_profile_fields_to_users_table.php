<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('surname', 50)->after('name');
            $table->string('phone', 20)->after('email');          // E.164
            $table->date('date_of_birth')->after('phone');
            $table->string('street', 255)->after('date_of_birth');
            $table->string('city', 100)->after('street');
            $table->char('country', 2)->after('city');             // ISO 3166-1 alpha-2
            $table->string('post_code', 12)->after('country');
            $table->timestamp('terms_accepted_at')->nullable();
            $table->string('terms_version', 32)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'surname', 'phone', 'date_of_birth', 'street', 'city',
                'country', 'post_code', 'terms_accepted_at', 'terms_version',
            ]);
        });
    }
};
