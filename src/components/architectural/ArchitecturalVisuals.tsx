import React from 'react';

/**
 * Refined Architectural Vector Renderings & Emblems
 * Designed exclusively for the "Architectural Digital Twin Experience"
 * Palette: #111416, #202629, #414B50, #F5F2EA, #C6A66B, #927A55, #56C8D8
 */

export const ArchitecturalLogoMark: React.FC<{ size?: number; darkSurface?: boolean }> = ({
  size = 36,
  darkSurface = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect
      x="1.5"
      y="1.5"
      width="37"
      height="37"
      rx="9"
      fill={darkSurface ? '#202629' : '#111416'}
      stroke="#C6A66B"
      strokeWidth="1.25"
    />
    {/* Architectural arch & twin wireframe */}
    <path
      d="M11 29V17.5C11 12.8 14.9 9 20 9C25.1 9 29 12.8 29 17.5V29"
      stroke="#F5F2EA"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M14.5 29V18.2C14.5 15.2 16.9 12.8 20 12.8C23.1 12.8 25.5 15.2 25.5 18.2V29"
      stroke="#C6A66B"
      strokeWidth="1.4"
    />
    <line x1="9" y1="29" x2="31" y2="29" stroke="#56C8D8" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="20" cy="18.5" r="2" fill="#56C8D8" />
  </svg>
);

export const ArchitecturalLibraryHeroVisual: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg viewBox="0 0 640 360" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="arch-sky" x1="0" y1="0" x2="640" y2="360">
        <stop offset="0%" stopColor="#1B2125" />
        <stop offset="55%" stopColor="#262E32" />
        <stop offset="100%" stopColor="#14181A" />
      </linearGradient>
      <linearGradient id="arch-sunbeam" x1="120" y1="30" x2="420" y2="330">
        <stop offset="0%" stopColor="#FFE9C2" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#C6A66B" stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id="oak-wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#C6A66B" />
        <stop offset="100%" stopColor="#856944" />
      </linearGradient>
    </defs>

    {/* Architectural interior frame */}
    <rect width="640" height="360" rx="16" fill="url(#arch-sky)" />

    {/* Tall Arched Library Curtain Windows on Left */}
    {[42, 118, 194].map((x) => (
      <g key={x}>
        <path
          d={`M${x} 240V92C${x} 66 ${x + 28} 48 ${x + 28} 48C${x + 28} 48 ${x + 56} 66 ${x + 56} 92V240H${x}Z`}
          fill="#DDE7E8"
          fillOpacity="0.16"
          stroke="#414B50"
          strokeWidth="2"
        />
        <line x1={x + 28} y1="50" x2={x + 28} y2="240" stroke="#414B50" strokeWidth="1.5" />
        <line x1={x} y1="145" x2={x + 56} y2="145" stroke="#414B50" strokeWidth="1.5" />
      </g>
    ))}

    {/* Diagonal Architectural Daylight Wash */}
    <polygon points="48,240 250,240 480,350 180,350" fill="url(#arch-sunbeam)" />

    {/* Curved Mezzanine Bookshelf Gallery */}
    <path
      d="M280 78C360 58 510 58 605 88V238H280V78Z"
      fill="#202629"
      stroke="#414B50"
      strokeWidth="1.5"
    />
    {/* Bookshelf tiers & warm cove illumination */}
    {[106, 138, 170, 202].map((y) => (
      <g key={y}>
        <line x1="295" y1={y} x2="590" y2={y + 6} stroke="#927A55" strokeWidth="2.5" />
        <line x1="295" y1={y - 2} x2="590" y2={y + 4} stroke="#C6A66B" strokeOpacity="0.35" strokeWidth="1" />
        {/* Architectural book blocks */}
        {[305, 345, 390, 440, 490, 535].map((bx, idx) => (
          <rect
            key={bx}
            x={bx}
            y={y - 20}
            width="28"
            height="19"
            rx="1.5"
            fill={idx % 2 === 0 ? '#927A55' : '#414B50'}
            fillOpacity="0.85"
          />
        ))}
      </g>
    ))}

    {/* Glass Mezzanine Balustrade */}
    <rect x="275" y="218" width="335" height="24" fill="#56C8D8" fillOpacity="0.08" stroke="#56C8D8" strokeOpacity="0.35" />

    {/* Stone Floor Plane with Perspective Lines */}
    <path d="M0 240H640V360H0V240Z" fill="#181C1F" />
    <line x1="0" y1="240" x2="640" y2="240" stroke="#414B50" strokeWidth="1.5" />
    {[140, 260, 380, 500].map((x) => (
      <line key={x} x1={x} y1="240" x2={x + (x - 320) * 0.45} y2="360" stroke="#2D3438" strokeWidth="1" />
    ))}

    {/* Long Architectural Oak Study Table */}
    <polygon points="150,275 490,275 525,315 115,315" fill="url(#oak-wood)" />
    <rect x="115" y="315" width="410" height="8" fill="#6E5536" />
    <rect x="148" y="323" width="10" height="28" fill="#111416" />
    <rect x="482" y="323" width="10" height="28" fill="#111416" />

    {/* Brass Linear Reading Lamps */}
    {[225, 405].map((lx) => (
      <g key={lx}>
        <line x1={lx} y1="290" x2={lx} y2="255" stroke="#C6A66B" strokeWidth="2.5" />
        <rect x={lx - 26} y="252" width="52" height="5" rx="2" fill="#C6A66B" />
        <polygon points={`${lx - 24},257 ${lx + 24},257 ${lx + 42},290 ${lx - 42},290`} fill="#FFE9C2" fillOpacity="0.14" />
      </g>
    ))}

    {/* Subtle Digital Twin Seat Status Nodes */}
    {[
      { x: 185, c: '#39A879' },
      { x: 270, c: '#D86D6D' },
      { x: 360, c: '#56C8D8' },
      { x: 450, c: '#C6A66B' },
    ].map((node, idx) => (
      <g key={idx}>
        <ellipse cx={node.x} cy="296" rx="14" ry="6" fill={node.c} fillOpacity="0.22" stroke={node.c} strokeWidth="1.2" />
        <circle cx={node.x} cy="296" r="4" fill={node.c} />
      </g>
    ))}
  </svg>
);

export const ArchitecturalCadDeskPreview: React.FC<{
  seatNumber: string;
  hasWindow: boolean;
  hasPower: boolean;
  isQuiet: boolean;
  isGroup: boolean;
}> = ({ seatNumber, hasWindow, hasPower, isQuiet, isGroup }) => (
  <svg viewBox="0 0 280 120" className="w-full h-full" fill="none" aria-hidden="true">
    <rect width="280" height="120" rx="10" fill="#181D20" />
    {/* Subtle CAD Grid */}
    {[40, 80, 120, 160, 200, 240].map((x) => (
      <line key={x} x1={x} y1="0" x2={x} y2="120" stroke="#242B2F" strokeWidth="1" />
    ))}
    {[30, 60, 90].map((y) => (
      <line key={y} x1="0" y1={y} x2="280" y2={y} stroke="#242B2F" strokeWidth="1" />
    ))}

    {/* Architectural Window Frame */}
    <rect
      x="16"
      y="14"
      width="74"
      height="58"
      rx="4"
      fill={hasWindow ? '#56C8D8' : '#2D3539'}
      fillOpacity={hasWindow ? 0.14 : 0.4}
      stroke={hasWindow ? '#56C8D8' : '#414B50'}
      strokeWidth="1.2"
    />
    <line x1="53" y1="14" x2="53" y2="72" stroke="#414B50" strokeWidth="1" />

    {/* Architectural Desk Silhouette */}
    <rect
      x="105"
      y={isGroup ? 24 : 30}
      width={isGroup ? 132 : 112}
      height={isGroup ? 54 : 42}
      rx={isGroup ? 24 : 4}
      fill="#927A55"
      fillOpacity="0.28"
      stroke="#C6A66B"
      strokeWidth="1.4"
    />
    {/* Ergonomic chair footprint */}
    <rect
      x="143"
      y="80"
      width="36"
      height="22"
      rx="6"
      fill="#2C3337"
      stroke="#56C8D8"
      strokeWidth="1.4"
    />

    {/* Acoustic & Power callout markers */}
    {hasPower && (
      <circle cx="204" cy="42" r="5" fill="#C6A66B" />
    )}
    {isQuiet && (
      <path d="M22 92H78" stroke="#39A879" strokeWidth="2" strokeDasharray="4 3" />
    )}
    <text
      x="161"
      y="56"
      textAnchor="middle"
      fill="#F5F2EA"
      fontSize="13"
      fontWeight="700"
      fontFamily="Manrope, sans-serif"
    >
      {seatNumber}
    </text>
  </svg>
);
