<?php

namespace App\Payments;

use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;

/** Renders the PDF invoice of a paid order. */
class InvoicePdf
{
    public function render(Order $order): string
    {
        return Pdf::loadView('pdf.invoice', [
            'order' => $order,
            'contents' => $order->contents(),
            'seller' => config('company'),
        ])->setPaper('a4')->output();
    }

    public static function filename(Order $order): string
    {
        return "Depthward-{$order->invoice_number}.pdf";
    }
}
