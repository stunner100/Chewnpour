/**
 * Shared building blocks for the landing page: class presets, page styles, icons, chips and the yellow slide citation (yellow is only used for "this came from your slide").
 */

export const SOFT = 'bg-[#f4f4f5]';

export const PILL_DARK =
  'inline-flex h-12 items-center rounded-full bg-[#141414] px-[22px] text-base font-semibold text-white transition-colors hover:bg-[#2a2a2a]';

export const PILL_LIGHT =
  'inline-flex h-12 items-center gap-2 rounded-full bg-[#f0f0f1] px-[22px] text-base font-semibold text-[#141414] transition-colors hover:bg-[#e6e6e8]';

export const SECTION_HEADING = 'cp-display m-0 text-[clamp(32px,3.6vw,44px)] font-bold leading-[1.1] tracking-[-0.01em]';

export const LandingStyles = () => (
  <style>{`
    .cp-display{font-family:'Bricolage Grotesque','Plus Jakarta Sans',system-ui,sans-serif;font-optical-sizing:auto;text-wrap:balance}
    .cp-root :where(a,button):focus-visible{outline:2px solid #007AFF;outline-offset:3px;border-radius:9999px}
    .cp-root summary:focus-visible{outline:2px solid #007AFF;outline-offset:2px;border-radius:16px}
    .cp-root details>summary{list-style:none;cursor:pointer}
    .cp-root details>summary::-webkit-details-marker{display:none}
    .cp-root details[open] .cp-chev{transform:rotate(180deg)}
    .cp-fade{-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)}
    @keyframes cpPop{from{opacity:0;transform:translateY(14px) scale(.7)}}
    @keyframes cpDrift{50%{translate:0 -10px}}
    @media (prefers-reduced-motion: no-preference){
      .cp-pop{animation:cpPop .5s cubic-bezier(.2,.8,.2,1) both}
      .cp-pop-2{animation-delay:.14s}.cp-pop-3{animation-delay:.28s}
      .cp-drift>span{animation:cpDrift 5s ease-in-out infinite}
      .cp-drift>span:nth-child(2n){animation-duration:6.5s;animation-delay:-2s}
    }
  `}</style>
);

export const ArrowIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const CheckIcon = ({ size = 16, strokeWidth = 2.6 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const DocIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M6 2h9l5 5v15H6z" />
    <path d="M14 2v6h6" />
  </svg>
);

/** Yellow tag that marks "this came from your slide". Yellow is only used for citations. */

export const SlideCitation = ({ children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 self-start rounded-md bg-[#FFF4C2] px-2 py-1 text-[11px] font-semibold text-[#7a5200] shadow-[inset_0_0_0_1px_#E8A400] ${className}`}
  >
    <DocIcon />
    {children}
  </span>
);

export const Bar = ({ width, className = 'bg-[#ececee]', height = 'h-1.5' }) => (
  <div className={`${height} rounded-full ${className}`} style={{ width }} />
);

export const Chip = ({ children, dark = false }) => (
  <span
    className={`rounded-full px-3 py-1.5 text-[13px] font-semibold ${
      dark ? 'bg-[#141414] text-white' : 'shadow-[inset_0_0_0_1px_#e4e4e7]'
    }`}
  >
    {children}
  </span>
);

export const Avatar = ({ initials, size }) => (
  <span
    aria-hidden="true"
    className="inline-flex flex-none items-center justify-center rounded-full bg-[#141414] font-bold text-white"
    style={{ width: size, height: size, fontSize: size < 34 ? 12 : 13 }}
  >
    {initials}
  </span>
);
