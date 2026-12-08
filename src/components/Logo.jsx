import React from 'react';

function NCMark({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 100 100" className={className}>
      {/* Navy circle background */}
      <circle cx="50" cy="50" r="50" fill="#0a1226" />
      {/* NC monogram - clean bold luxury styling */}
      <text
        x="50"
        y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FAF8F3"
        fontFamily="Montserrat, sans-serif"
        fontWeight="800"
        fontSize="40"
        letterSpacing="-1.5"
      >
        NC
      </text>
    </svg>
  );
}

export default function Logo({ size = 'md', showText = true }) {
  const sizes = {
    sm: { mark: 'h-8 w-8',   main: 'text-sm',   sub: 'text-[8px]' },
    md: { mark: 'h-10 w-10', main: 'text-base', sub: 'text-[9px]' },
    lg: { mark: 'h-14 w-14', main: 'text-xl',   sub: 'text-[10px]' },
  };

  const s = sizes[size];

  return (
    <div className="flex items-center gap-2.5">
      <NCMark className={s.mark} />
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-serif ${s.main} text-navy tracking-tight`}>
            Northvale Crest<span className="text-gold-deep"> Capital</span>
          </span>
          <span className={`${s.sub} font-semibold tracking-[0.2em] text-gold-deep mt-0.5`}>
            PRIVATE BANKING
          </span>
        </div>
      )}
    </div>
  );
}
