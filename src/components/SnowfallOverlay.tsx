import React from 'react';

const SNOWFLAKES = [
  { left: '6%', size: 6, duration: '11s', delay: '0s', opacity: 0.55 },
  { left: '14%', size: 8, duration: '14s', delay: '2s', opacity: 0.45 },
  { left: '23%', size: 5, duration: '10s', delay: '4s', opacity: 0.6 },
  { left: '34%', size: 9, duration: '16s', delay: '1s', opacity: 0.4 },
  { left: '45%', size: 6, duration: '12s', delay: '5s', opacity: 0.5 },
  { left: '57%', size: 7, duration: '13s', delay: '0.5s', opacity: 0.55 },
  { left: '68%', size: 5, duration: '9.5s', delay: '3s', opacity: 0.6 },
  { left: '78%', size: 8, duration: '15s', delay: '2.5s', opacity: 0.45 },
  { left: '88%', size: 6, duration: '11.5s', delay: '1.5s', opacity: 0.5 },
  { left: '94%', size: 7, duration: '13.5s', delay: '4.5s', opacity: 0.4 },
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
          className="animate-snowfall absolute -top-6 rounded-full bg-[#D97706]/25 shadow-[0_0_8px_rgba(245,158,11,0.35)]"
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
