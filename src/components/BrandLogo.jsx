import React from 'react';

export default function BrandLogo({ size = 'md', showSubtitle = false }) {
  const iconSize = size === 'lg' ? 'w-9 h-9' : size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const textSize =
    size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-2xl md:text-[28px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none" dir="ltr">
      <svg
        viewBox="0 0 48 56"
        className={`${iconSize} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M24 3L44 37L24 53L4 37L24 3Z"
          stroke="#434c4e"
          strokeWidth="2.6"
          strokeLinejoin="miter"
        />
        <path d="M24 3V53" stroke="#434c4e" strokeWidth="2.2" />
        <path d="M24 27L4 37" stroke="#434c4e" strokeWidth="2" />
        <path d="M24 27L44 37" stroke="#434c4e" strokeWidth="2" />
        <path d="M24 3L35 32L24 53V3Z" fill="#28724f" />
        <path d="M16 17L12 29L18 33" stroke="#434c4e" strokeWidth="1.8" />
        <circle cx="18" cy="33" r="2.2" fill="#ffffff" stroke="#434c4e" strokeWidth="1.8" />
        <path d="M32 16L36 25" stroke="#434c4e" strokeWidth="1.8" />
        <circle cx="36" cy="25" r="2.2" fill="#ffffff" stroke="#434c4e" strokeWidth="1.8" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-ui font-semibold tracking-tight text-[#434c4e] ${textSize}`}>
          AIctro
        </span>
        {showSubtitle && (
          <span className="text-[10px] tracking-[0.18em] uppercase text-[#28724f] font-medium mt-0.5">
            SMART ELECTRONICS
          </span>
        )}
      </div>
    </div>
  );
}
