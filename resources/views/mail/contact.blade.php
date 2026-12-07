@extends('mail.layout')
@section('content')
<p>New message from the contact form.</p>
<table cellpadding="6" style="font-size:15px;color:#ECE9E1;">
  <tr><td style="color:#9AA0AE;">From</td><td>{{ $contact['name'] }} &lt;{{ $contact['email'] }}&gt;</td></tr>
  <tr><td style="color:#9AA0AE;">Topic</td><td>{{ $contact['topic_label'] }}</td></tr>
  @if (! empty($contact['order']))<tr><td style="color:#9AA0AE;">Order</td><td>{{ $contact['order'] }}</td></tr>@endif
  <tr><td style="color:#9AA0AE;">Account</td><td>{{ $contact['user_id'] ? 'Player #'.$contact['user_id'] : 'Not logged in' }}</td></tr>
</table>
<div style="margin-top:16px;padding:16px;background:#07080D;border-radius:8px;white-space:pre-wrap;">{{ $contact['message'] }}</div>
<p style="color:#9AA0AE;font-size:13px;">Reply to this email to answer {{ $contact['name'] }} directly.</p>
@endsection
