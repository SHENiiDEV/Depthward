<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    protected $fillable = ['user_id', 'product', 'amount', 'currency', 'status', 'gateway', 'gateway_id', 'paid_at'];

    protected function casts(): array
    {
        return ['paid_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function productName(): string
    {
        return config("shop.products.{$this->product}.name", $this->product);
    }

    public function number(): string
    {
        return 'DW-'.str_pad((string) $this->id, 6, '0', STR_PAD_LEFT);
    }
}
