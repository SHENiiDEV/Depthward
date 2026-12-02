<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Invoice {{ $order->invoice_number }}</title>
<style>
    @page { margin: 48px 52px; }
    * { font-family: 'DejaVu Sans', sans-serif; }
    body { color: #1b1e2a; font-size: 11px; line-height: 1.5; }
    .top { width: 100%; border-collapse: collapse; }
    .brand { font-family: 'DejaVu Serif', serif; font-size: 24px; letter-spacing: 3px; color: #a06c22; }
    .tag { color: #6b7080; font-size: 10px; }
    h1 { font-size: 20px; margin: 0; text-align: right; font-weight: bold; }
    .meta { text-align: right; color: #4a4f5e; }
    .rule { height: 3px; background: #e8b45a; margin: 22px 0 24px; }
    .parties { width: 100%; border-collapse: collapse; }
    .parties td { vertical-align: top; width: 50%; }
    .label { font-size: 9px; color: #8a8f9c; letter-spacing: 1px; margin-bottom: 4px; }
    .items { width: 100%; border-collapse: collapse; margin-top: 30px; }
    .items th { text-align: left; font-size: 9px; color: #8a8f9c; letter-spacing: 1px; font-weight: normal; border-bottom: 1px solid #d5d7dd; padding: 0 0 6px; }
    .items td { padding: 10px 0; border-bottom: 1px solid #eceef2; vertical-align: top; }
    .num { text-align: right; white-space: nowrap; padding-left: 18px; }
    .contents { color: #6b7080; font-size: 10px; margin-top: 2px; }
    .totals { width: 46%; margin-left: 54%; border-collapse: collapse; margin-top: 14px; }
    .totals td { padding: 4px 0; }
    .grand td { font-size: 14px; font-weight: bold; border-top: 2px solid #1b1e2a; padding-top: 8px; }
    .paid { display: inline-block; margin-top: 26px; padding: 6px 12px; border: 1.5px solid #1f9d6b; color: #1f9d6b; font-weight: bold; border-radius: 4px; }
    .notes { margin-top: 30px; color: #6b7080; font-size: 9.5px; }
    .footer { position: fixed; bottom: -20px; left: 0; right: 0; text-align: center; color: #8a8f9c; font-size: 9px; }
</style>
</head>
<body>
    <table class="top">
        <tr>
            <td>
                <div class="brand">DEPTHWARD</div>
                <div class="tag">A dark-fantasy auto-battler in your browser</div>
            </td>
            <td>
                <h1>Invoice</h1>
                <div class="meta">
                    No. {{ $order->invoice_number }}<br>
                    Date {{ $order->paid_at->format('d M Y') }}<br>
                    Order {{ $order->number }}
                </div>
            </td>
        </tr>
    </table>

    <div class="rule"></div>

    <table class="parties">
        <tr>
            <td>
                <div class="label">SELLER</div>
                <b>{{ $seller['name'] }}</b><br>
                {{ $seller['address'] }}<br>
                Reg. no. {{ $seller['reg_number'] }}<br>
                {{ $seller['email'] }}
            </td>
            <td>
                <div class="label">BILLED TO</div>
                @php($b = $order->billing ?? [])
                <b>{{ $b['name'] ?? $order->user->name }}</b><br>
                @if (! empty($b['street'])){{ $b['street'] }}<br>@endif
                @if (! empty($b['city'])){{ trim(($b['post_code'] ?? '').' '.$b['city']) }}<br>@endif
                @if (! empty($b['country'])){{ $b['country'] }}<br>@endif
                {{ $b['email'] ?? $order->user->email }}
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr><th>DESCRIPTION</th><th class="num">QTY</th><th class="num">PRICE</th><th class="num">AMOUNT</th></tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    <b>{{ $order->productName() }}</b>
                    <div class="contents">{{ implode(' · ', $contents) }}</div>
                </td>
                <td class="num">1</td>
                <td class="num">{{ \Illuminate\Support\Number::currency($order->amount / 100, $order->currency, 'en') }}</td>
                <td class="num">{{ \Illuminate\Support\Number::currency($order->amount / 100, $order->currency, 'en') }}</td>
            </tr>
        </tbody>
    </table>

    <table class="totals">
        <tr class="grand"><td>Total</td><td class="num">{{ \Illuminate\Support\Number::currency($order->amount / 100, $order->currency, 'en') }}</td></tr>
    </table>

    <div class="paid">PAID {{ $order->paid_at->format('d M Y, H:i') }} UTC</div>
    @if ($order->gateway === 'test')
        <div class="notes"><b>Test payment.</b> This order was paid through the test gateway. No money was charged.</div>
    @endif

    <div class="notes">
        Digital content, delivered to the account immediately after payment. In-game items are a virtual good: they cannot be withdrawn,
        exchanged for money or transferred to another player. Refunds follow the policy at {{ url('/refund') }}.
    </div>

    <div class="footer">{{ $seller['name'] }} · {{ $seller['address'] }} · {{ $seller['email'] }}</div>
</body>
</html>
