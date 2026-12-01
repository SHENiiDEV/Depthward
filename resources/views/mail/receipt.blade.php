@extends('mail.layout')
@section('content')
<p>Hello {{ $user->name }}, thank you for your purchase.</p>
<table cellpadding="6" style="font-size:15px;color:#ECE9E1;">
  <tr><td style="color:#9AA0AE;">Item</td><td>{{ $order->productName() }}</td></tr>
  <tr><td style="color:#9AA0AE;">Amount</td><td>{{ number_format($order->amount / 100, 2) }} {{ $order->currency }}</td></tr>
  <tr><td style="color:#9AA0AE;">Order</td><td>{{ $order->number() }}</td></tr>
  <tr><td style="color:#9AA0AE;">Date</td><td>{{ $order->paid_at->format('Y-m-d H:i') }} UTC</td></tr>
</table>
<p style="color:#9AA0AE;font-size:13px;">Sold by {{ config('company.name') }}, {{ config('company.address') }}. In-game items have no monetary value.</p>
@endsection
