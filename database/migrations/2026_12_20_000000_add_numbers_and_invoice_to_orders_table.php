<?php

use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('number', 16)->nullable()->unique()->after('id');
            $table->string('invoice_number', 20)->nullable()->unique()->after('number');
            $table->json('billing')->nullable()->after('paid_at');
        });

        // Existing orders get a random number; paid ones get an invoice in the order they were paid.
        DB::table('orders')->orderBy('id')->each(function ($order) {
            DB::table('orders')->where('id', $order->id)->update(['number' => Order::randomNumber()]);
        });
        DB::table('orders')->whereNotNull('paid_at')->where('status', 'paid')->orderBy('paid_at')->orderBy('id')->each(function ($order) {
            DB::table('orders')->where('id', $order->id)->update([
                'invoice_number' => Order::nextInvoiceNumber(Carbon::parse($order->paid_at)->year),
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropUnique(['number']);
            $table->dropUnique(['invoice_number']);
            $table->dropColumn(['number', 'invoice_number', 'billing']);
        });
    }
};
