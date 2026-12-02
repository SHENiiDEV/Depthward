<?php

namespace App\Payments;

use App\Game\Economy;
use App\Models\User;
use Illuminate\Validation\ValidationException;

/** Prices and contents of an order the player builds from single items (any number of crystals, gold, scrolls, runes). */
class CustomOrder
{
    /**
     * @param  array<string, int>  $steps  steps per item, e.g. ['crystals' => 25, 'scrolls' => 3]
     * @return array{amount: int, grants: array<string, int>}
     */
    public static function quote(array $steps, User $user): array
    {
        $amount = 0;
        $grants = [];
        foreach (config('shop.custom.items') as $key => $item) {
            $count = (int) ($steps[$key] ?? 0);
            if ($count <= 0) {
                continue;
            }
            $amount += $count * $item['cents_per_step'];
            $units = $count * $item['step'];
            $grants[$key] = ($item['per_fight'] ?? false) ? $units * self::goldPerFight($user) : $units;
        }

        if ($grants === []) {
            throw ValidationException::withMessages(['product' => 'Choose at least one item.']);
        }
        if ($amount < config('shop.custom.min_total')) {
            throw ValidationException::withMessages(['product' => 'The smallest order is '.number_format(config('shop.custom.min_total') / 100, 2).' '.config('payment.currency').'.']);
        }

        return ['amount' => $amount, 'grants' => $grants];
    }

    /** Validation rules for the steps of each item. */
    public static function rules(): array
    {
        return collect(config('shop.custom.items'))
            ->mapWithKeys(fn ($item, $key) => ["items.$key" => ['nullable', 'integer', 'min:0', 'max:'.$item['max_steps']]])
            ->all();
    }

    public static function goldPerFight(User $user): int
    {
        return Economy::fightGold(max(1, $user->depth));
    }
}
