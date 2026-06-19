import React from 'react';

export default function Logo({ size = 'md' }) {
  const sizes = {
    sm: { crown: 'text-2xl', main: 'text-base', sub: 'text-[9px]' },
    md: { crown: 'text-3xl', main: 'text-xl', sub: 'text-[10px]' },
    lg: { crown: 'text-4xl', main: 'text-2xl', sub: 'text-xs' },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-2.5">
      <span className={s.crown}>👑</span>
      <div className="flex flex-col leading-none">
        <span className={`font-serif ${s.main} text-navy`}>CrownBridge<span className="text-gold-deep">Pro</span></span>
        <span className={`${s.sub} font-semibold tracking-[0.25em] text-gold-deep mt-1`}>
          PRIVATE BANKING
        </span>
      </div>
    </div>
  );
}
