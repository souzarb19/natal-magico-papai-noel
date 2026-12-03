import React from 'react';

const SNOWFLAKES = [
  { left: '4%', size: 6, duration: '11s', delay: '0s', opacity: 0.65, gold: true },
  { left: '11%', size: 9, duration: '15s', delay: '1.5s', opacity: 0.55, gold: false },
  { left: '18%', size: 5, duration: '10s', delay: '3.2s', opacity: 0.7, gold: true },
  { left: '26%', size: 8, duration: '13.5s', delay: '0.8s', opacity: 0.5, gold: false },
  { left: '35%', size: 10, duration: '17s', delay: '2.4s', opacity: 0.45, gold: true },
  { left: '44%', size: 6, duration: '12s', delay: '4.5s', opacity: 0.65, gold: false },
  { left: '53%', size: 8, duration: '14s', delay: '0.5s', opacity: 0.6, gold: true },
  { left: '62%', size: 5, duration: '9.5s', delay: '2.8s', opacity: 0.7, gold: false },
  { left: '71%', size: 9, duration: '15.5s', delay: '1.2s', opacity: 0.55, gold: true },
  { left: '80%', size: 6, duration: '11.5s', delay: '3.6s', opacity: 0.6, gold: false },
  { left: '88%', size: 8, duration: '13s', delay: '1.9s', opacity: 0.5, gold: true },
  { left: '95%', size: 7, duration: '14.5s', delay: '4.2s', opacity: 0.55, gold: false },
];

export const SnowfallOverlay: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className={`animate-snowfall absolute -top-6 rounded-full ${
            flake.gold
              ? 'bg-[#F59E0B]/40 shadow-[0_0_12px_rgba(245,158,11,0.55)]'
              : 'bg-white/85 shadow-[0_0_10px_rgba(255,255,255,0.9)] ring-1 ring-amber-200/50'
          }`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
};
