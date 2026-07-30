import React from 'react';

interface LogoProps {
  customLogoUrl?: string | null;
  className?: string;
  size?: number;
}

export const CVIzzatiLogo: React.FC<LogoProps> = ({ customLogoUrl, className = '', size = 56 }) => {
  if (customLogoUrl) {
    return (
      <img
        src={customLogoUrl}
        alt="Logo CV. Izzati"
        style={{ width: size, height: size }}
        className={`object-contain rounded-full shadow-sm border border-emerald-100 ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden shadow-sm bg-white border border-emerald-100 p-1 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Deep Green Outer Crescent Arch */}
        <circle cx="100" cy="100" r="92" fill="none" stroke="#006837" strokeWidth="16" />
        
        {/* Crescent Shape filled in top right */}
        <path
          d="M 30 110 C 20 40, 110 10, 180 80 C 160 30, 90 25, 40 80 C 32 90, 30 100, 30 110 Z"
          fill="#006837"
        />

        {/* Outer Green Crescent Belt */}
        <path
          d="M 175 60 A 82 82 0 1 1 50 175 A 92 92 0 1 0 175 60 Z"
          fill="#006837"
        />

        {/* Human Figure in Center */}
        {/* Head */}
        <circle cx="100" cy="72" r="9" fill="#006837" />
        
        {/* Body & Arms */}
        <path
          d="M 82 92 C 90 88, 95 86, 100 86 C 105 86, 110 88, 118 92 C 112 108, 108 120, 116 138 C 108 132, 100 130, 92 132 C 84 130, 76 132, 68 138 C 76 120, 72 108, 68 92 C 76 88, 81 86, 82 92 Z"
          fill="#006837"
        />
        
        <path
          d="M 100 88 C 88 92, 78 100, 70 115 C 80 120, 90 122, 100 150 C 110 122, 120 120, 130 115 C 122 100, 112 92, 100 88 Z"
          fill="#006837"
        />

        {/* IZZATI Curved Text along lower left arc */}
        <path id="textArc" d="M 35 125 A 72 72 0 0 0 125 182" fill="none" />
        <text fill="#006837" fontSize="19" fontWeight="800" fontFamily="serif" letterSpacing="6">
          <textPath href="#textArc" startOffset="0%">
            IZZATI
          </textPath>
        </text>
      </svg>
    </div>
  );
};
