<?php

namespace App\Mail;

use App\Models\Order;
use App\Payments\InvoicePdf;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Attachment;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentReceiptMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order)
    {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Payment receipt '.$this->order->number);
    }

    public function content(): Content
    {
        return new Content(view: 'mail.receipt', with: ['user' => $this->order->user]);
    }

    /**
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        if (! $this->order->hasInvoice()) {
            return [];
        }

        return [
            Attachment::fromData(fn () => app(InvoicePdf::class)->render($this->order), InvoicePdf::filename($this->order))
                ->withMime('application/pdf'),
        ];
    }
}
