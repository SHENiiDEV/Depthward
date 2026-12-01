@extends('mail.layout')
@section('content')
<p>Hello {{ $user->name }},</p>
<p>We received a request to reset your password. This link is valid for 60 minutes.</p>
<p><a href="{{ $resetUrl }}" style="color:#E8B45A;">Choose a new password</a></p>
<p style="color:#9AA0AE;">If you did not request this, you can ignore this email.</p>
@endsection
