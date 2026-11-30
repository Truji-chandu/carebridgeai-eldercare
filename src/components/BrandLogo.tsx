interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconBox =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <div
        className={`${iconBox} rounded-xl bg-gradient-to-br from-[#0B5D5B] to-[#084645] text-[#F8F5EE] flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
          {/* Warm bridge + soundwave pulse emblem for CareBridge AI */}
          <path
            d="M5 20.5C8.2 13.5 12 10 16 10C20 10 23.8 13.5 27 20.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M10.5 20.5C12.2 16.8 14 15 16 15C18 15 19.8 16.8 21.5 20.5"
            stroke="#F2C97D"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M4 23.5H28"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="7.5" r="1.7" fill="#F2C97D" />
        </svg>
      </div>
      <span
        className={`font-display font-semibold tracking-tight text-[#142423] whitespace-nowrap ${textClass}`}
      >
        CareBridgeAI
      </span>
    </div>
  );
}
