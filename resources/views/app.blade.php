<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ config('app.name') }}</title>
    <link rel="icon" href="/favicon.ico" sizes="48x48">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta name="theme-color" content="#07080D">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Depthward">
    <meta property="og:title" content="Depthward — There is no bottom">
    <meta property="og:description" content="A free dark-fantasy auto-battler in your browser. Collect heroes and descend forever.">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:image" content="{{ asset('art/landing/og-image.jpg') }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="{{ asset('art/landing/og-image.jpg') }}">
    <link rel="preload" href="/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/cinzel-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
    @viteReactRefresh
    @if (file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @else
        {{-- The stylesheet is small (about 11 KB compressed), so it is inlined: no request blocks the first paint. --}}
        <style>{!! Vite::content('resources/css/app.css') !!}</style>
        @vite('resources/js/app.jsx')
    @endif
    @inertiaHead
</head>
<body>
    @if (request()->routeIs('home'))
        @include('partials.boot-hero')
    @endif
    @inertia
</body>
</html>
