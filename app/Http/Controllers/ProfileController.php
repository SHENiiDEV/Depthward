<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Payments\InvoicePdf;
use App\Rules\AllowedCountry;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $u = $request->user();

        return Inertia::render('Profile', [
            'profile' => $u->only('email', 'name', 'surname', 'phone', 'street', 'city', 'country', 'post_code') + ['date_of_birth' => $u->date_of_birth->toDateString()],
            'verified' => $u->hasVerifiedEmail(),
            'countries' => collect(config('countries.all'))->reject(fn ($n, $c) => in_array($c, config('countries.excluded'), true))
                ->map(fn ($name, $code) => ['code' => $code, 'name' => $name])->sortBy('name')->values(),
            'orders' => $u->orders()->latest()->limit(100)->get()->map(fn ($o) => [
                'number' => $o->number, 'product' => $o->productName(), 'amount' => $o->amount, 'currency' => $o->currency,
                'status' => $o->status, 'date' => $o->created_at->toDateTimeString(),
                'invoiceUrl' => $o->hasInvoice() ? route('profile.invoice', $o) : null,
            ]),
        ]);
    }

    /** The PDF invoice of one of the player's own paid orders. */
    public function invoice(Request $request, Order $order, InvoicePdf $invoice): Response
    {
        abort_unless($order->user_id === $request->user()->id && $order->hasInvoice(), 404);

        return response($invoice->render($order), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.InvoicePdf::filename($order).'"',
        ]);
    }

    /** Name, address and phone are editable; email and date of birth are not. */
    public function update(Request $request)
    {
        $request->merge([
            'country' => strtoupper((string) $request->input('country')),
            'phone' => preg_replace('/[\s\-().]/', '', (string) $request->input('phone')),
        ]);
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:50'],
            'surname' => ['required', 'string', 'min:2', 'max:50'],
            'phone' => ['required', 'regex:/^\+[1-9]\d{6,14}$/'],
            'street' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'country' => ['required', 'string', 'size:2', new AllowedCountry],
            'post_code' => ['required', 'string', 'max:12'],
        ], ['phone.regex' => 'Enter a valid phone number with country code.']);

        $request->user()->update($data);

        return back()->with('status', 'Profile saved.');
    }
}
