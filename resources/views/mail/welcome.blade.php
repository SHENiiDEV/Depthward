@extends('mail.layout')
@section('content')
<p>Hello {{ $user->name }},</p>
<p>The Rift is open and your Order awaits. Confirm your email — it is required before your first purchase.</p>
<p><a href="{{ $verifyUrl }}" style="color:#E8B45A;">Confirm email</a></p>
<p style="margin-top:24px;"><a href="{{ $playUrl }}" style="display:inline-block;background:#E8B45A;color:#07080D;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Play</a></p>
@endsection
