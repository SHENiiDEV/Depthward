<?php

namespace App\Models;

use App\Http\Controllers\ShopController;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    /** Letters and digits that cannot be confused with each other (no 0/O, 1/I/L). */
    private const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

    protected $fillable = ['user_id', 'product', 'amount', 'currency', 'grants', 'status', 'gateway', 'gateway_id', 'paid_at'];

    protected function casts(): array
    {
        return ['paid_at' => 'datetime', 'billing' => 'array', 'grants' => 'array'];
    }

    protected static function booted(): void
    {
        static::creating(function (Order $order) {
            $order->number ??= self::randomNumber();
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function productName(): string
    {
        return $this->product === 'custom' ? 'Custom order' : config("shop.products.{$this->product}.name", $this->product);
    }

    /**
     * What the order delivers: the snapshot taken when it was placed, or the catalogue for older orders.
     *
     * @return array<string, mixed>
     */
    public function deliverables(): array
    {
        return $this->grants ?? config("shop.products.{$this->product}.grants", []);
    }

    /** @return list<string> */
    public function contents(): array
    {
        return ShopController::describe($this->deliverables());
    }

    public function hasInvoice(): bool
    {
        return $this->invoice_number !== null;
    }

    /** A unique, unguessable order number such as DW-7KQ3-M9XA. */
    public static function randomNumber(): string
    {
        do {
            $code = '';
            for ($i = 0; $i < 8; $i++) {
                $code .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
            }
            $number = 'DW-'.substr($code, 0, 4).'-'.substr($code, 4);
        } while (self::query()->where('number', $number)->exists());

        return $number;
    }

    /**
     * Invoices are numbered in an unbroken sequence per year (INV-2026-000001), as tax rules expect.
     * Call inside the transaction that marks the order paid.
     */
    public static function nextInvoiceNumber(int $year): string
    {
        $prefix = "INV-{$year}-";
        $last = self::query()->where('invoice_number', 'like', $prefix.'%')->max('invoice_number');
        $next = $last ? ((int) substr($last, strlen($prefix))) + 1 : 1;

        return $prefix.str_pad((string) $next, 6, '0', STR_PAD_LEFT);
    }
}
