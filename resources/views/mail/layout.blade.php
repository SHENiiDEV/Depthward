<!doctype html>
<html lang="en">
<body style="margin:0;background:#07080D;font-family:Inter,Arial,sans-serif;color:#ECE9E1;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#12141C;border-radius:12px;padding:32px;">
    <tr><td style="font-family:Georgia,serif;font-size:26px;color:#E8B45A;padding-bottom:16px;">{{ config('app.name') }}</td></tr>
    <tr><td style="font-size:15px;line-height:1.6;">@yield('content')</td></tr>
    <tr><td style="padding-top:32px;font-size:12px;color:#9AA0AE;border-top:1px solid #1B1E2A;">
      {{ config('company.name') }}<br>{{ config('company.address') }}<br>Reg. no. {{ config('company.reg_number') }} · {{ config('company.email') }}
    </td></tr>
  </table>
</td></tr></table>
</body>
</html>
