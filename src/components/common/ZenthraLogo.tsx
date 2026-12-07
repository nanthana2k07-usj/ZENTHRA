import React from 'react';

interface ZenthraLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export const ZenthraLogo: React.FC<ZenthraLogoProps> = ({
  className = '',
  size = 36,
  showText = true,
}) => {
  return (
    <div className={`flex items-center space-x-2.5 ${className}`}>
      {/* SVG Emblem Logo */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 drop-shadow-sm"
      >
        {/* Hexagonal Shield Base */}
        <polygon points="50,5 90,25 90,75 50,95 10,75 10,25" fill="#059669" />

        {/* Inner Dark Tech Inset */}
        <polygon points="50,12 83,29 83,71 50,88 17,71 17,29" fill="#0F172A" />

        {/* Stylized Emerald Z Path */}
        <path
          d="M30 32H70L38 68H70"
          stroke="#10B981"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Agarbatti Drying Flame / Heat Symbol inside Z */}
        <path
          d="M50 22C50 22 56 28 56 33C56 36.3 53.3 39 50 39C46.7 39 44 36.3 44 33C44 28 50 22 50 22Z"
          fill="#F59E0B"
        />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className="font-extrabold tracking-tight text-lg leading-none font-mono text-slate-900 dark:text-white">
            ZENTHRA
          </span>
          <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">
            Smart Agarbatti Drying
          </span>
        </div>
      )}
    </div>
  );
};
