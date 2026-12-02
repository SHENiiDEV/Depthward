{{-- A static copy of the landing's first screen, painted before the JavaScript arrives.
     RiftFrames removes it once the real header has drawn its first frame. Keep the text in sync with Landing.jsx. --}}
<div id="boot-hero" inert class="fixed inset-0 z-40 overflow-hidden bg-bg">
    <picture>
        <source media="(max-width: 767px), (pointer: coarse)" srcset="/art/landing/descent/m/frame-0001.webp" width="810" height="1440">
        <img src="/art/landing/descent/d/frame-0001.webp" alt="" width="1920" height="1080" fetchpriority="high" decoding="async" class="absolute inset-0 h-full w-full object-cover">
    </picture>
    <div class="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-bg/70 px-4 py-3 backdrop-blur">
        <span class="inline-flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="size-8 shrink-0 drop-shadow-[0_0_8px_rgba(34,211,238,0.35)]" aria-hidden="true">
  <defs>
    <linearGradient id="boot-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE7B0"/><stop offset="0.45" stop-color="#E8B45A"/><stop offset="1" stop-color="#A06C22"/>
    </linearGradient>
    <linearGradient id="boot-rift" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F2FDFF"/><stop offset="0.3" stop-color="#22D3EE"/><stop offset="1" stop-color="#7B5CFF"/>
    </linearGradient>
    <radialGradient id="boot-glow" cx="0.5" cy="0.7" r="0.55">
      <stop offset="0" stop-color="#3FD9F2" stop-opacity="0.6"/><stop offset="0.6" stop-color="#6C4BFF" stop-opacity="0.18"/><stop offset="1" stop-color="#6C4BFF" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="boot-arch"><path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z"/></clipPath>
  </defs>
  <path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" fill="#090B14"/>
  <g clip-path="url(#boot-arch)">
    <rect x="0" y="0" width="64" height="64" fill="url(#boot-glow)"/>
    <path d="M0 22 L17 26 L22 36 L27 44 L29.5 64 L0 64 Z" fill="#151A2A"/>
    <path d="M64 20 L47 25 L43 35 L37 45 L34.5 64 L64 64 Z" fill="#151A2A"/>
    <path d="M8 23.5 L17 26 L22 36 L27 44 L29.5 64" fill="none" stroke="#E8B45A" stroke-opacity="0.55" stroke-width="1"/>
    <path d="M56 22.5 L47 25 L43 35 L37 45 L34.5 64" fill="none" stroke="#E8B45A" stroke-opacity="0.55" stroke-width="1"/>
    <path d="M32 14 L33.6 24 L31.4 31 L34.4 40 L31 48 L35.5 64 L28.5 64 L30.4 48 L28.6 40 L31.6 31 L30.6 24 Z" fill="url(#boot-rift)"/>
  </g>
  <path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" fill="none" stroke="url(#boot-gold)" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M32 0.2 L35.2 4 L32 7.8 L28.8 4 Z" fill="url(#boot-gold)" stroke="#090B14" stroke-width="0.8"/>
  <path d="M4 61 H60" stroke="url(#boot-gold)" stroke-width="3.4" stroke-linecap="round"/>
</svg>
<span class="logo-word font-display font-bold text-xl">Depthward</span></span>
        <span class="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-amber px-4 font-semibold text-bg sm:px-5">Play free</span>
    </div>
    <div class="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        <div class="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[60vh] w-[min(96vw,820px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(7,8,13,0.62),transparent_70%)]"></div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="mb-4 size-16 drop-shadow-[0_0_24px_rgba(34,211,238,0.55)] sm:size-24" aria-hidden="true">
  <defs>
    <linearGradient id="bootb-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE7B0"/><stop offset="0.45" stop-color="#E8B45A"/><stop offset="1" stop-color="#A06C22"/>
    </linearGradient>
    <linearGradient id="bootb-rift" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F2FDFF"/><stop offset="0.3" stop-color="#22D3EE"/><stop offset="1" stop-color="#7B5CFF"/>
    </linearGradient>
    <radialGradient id="bootb-glow" cx="0.5" cy="0.7" r="0.55">
      <stop offset="0" stop-color="#3FD9F2" stop-opacity="0.6"/><stop offset="0.6" stop-color="#6C4BFF" stop-opacity="0.18"/><stop offset="1" stop-color="#6C4BFF" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="bootb-arch"><path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z"/></clipPath>
  </defs>
  <path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" fill="#090B14"/>
  <g clip-path="url(#bootb-arch)">
    <rect x="0" y="0" width="64" height="64" fill="url(#bootb-glow)"/>
    <path d="M0 22 L17 26 L22 36 L27 44 L29.5 64 L0 64 Z" fill="#151A2A"/>
    <path d="M64 20 L47 25 L43 35 L37 45 L34.5 64 L64 64 Z" fill="#151A2A"/>
    <path d="M8 23.5 L17 26 L22 36 L27 44 L29.5 64" fill="none" stroke="#E8B45A" stroke-opacity="0.55" stroke-width="1"/>
    <path d="M56 22.5 L47 25 L43 35 L37 45 L34.5 64" fill="none" stroke="#E8B45A" stroke-opacity="0.55" stroke-width="1"/>
    <path d="M32 14 L33.6 24 L31.4 31 L34.4 40 L31 48 L35.5 64 L28.5 64 L30.4 48 L28.6 40 L31.6 31 L30.6 24 Z" fill="url(#bootb-rift)"/>
  </g>
  <path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" fill="none" stroke="url(#bootb-gold)" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M32 0.2 L35.2 4 L32 7.8 L28.8 4 Z" fill="url(#bootb-gold)" stroke="#090B14" stroke-width="0.8"/>
  <path d="M4 61 H60" stroke="url(#bootb-gold)" stroke-width="3.4" stroke-linecap="round"/>
</svg>

        <h1 class="logo-word font-display font-bold text-5xl drop-shadow-[0_0_30px_rgba(232,180,90,0.45)] sm:text-8xl">Depthward</h1>
        <p class="mt-4 max-w-md text-lg text-text/80">There is no bottom. How deep will you go?</p>
        <p class="mt-3 max-w-xl text-base leading-relaxed text-text sm:text-lg">A free browser auto-battler. Collect 20 heroes, build a squad of five and descend through floors that never end.</p>
        <span class="mt-8 inline-flex min-h-11 items-center rounded-lg bg-amber px-10 text-lg font-semibold text-bg shadow-[0_0_30px_rgba(232,180,90,0.35)]">Play free</span>
        <p class="mt-3 text-sm text-muted">No download — plays on phone and desktop.</p>
    </div>
</div>
