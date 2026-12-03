import React from 'react';
import { motion } from 'framer-motion';
import type { AchievementBadge, SeatFacilities } from '../../types/seatFinder';

/**
 * Cozy Campus World — Unified 3D-Styled Vector Illustrations & Character Art
 * Consistent palette: #A9D8F2, #356B91, #A9DDBD, #FFF5E6, #FFC9A8, #D9CBF4, #FFE69A, #283746
 */

export const CozyBrandEmblem: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="cb-bg" x1="0" y1="0" x2="48" y2="48">
        <stop offset="0%" stopColor="#FFE69A" />
        <stop offset="100%" stopColor="#FFC9A8" />
      </linearGradient>
      <linearGradient id="cb-book" x1="10" y1="14" x2="38" y2="36">
        <stop offset="0%" stopColor="#A9D8F2" />
        <stop offset="100%" stopColor="#356B91" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#cb-bg)" />
    <rect x="4" y="4" width="40" height="40" rx="12" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
    {/* Open book pages */}
    <path d="M11 18C11 15.8 12.8 14 15 14H23.5V33H15C12.8 33 11 31.2 11 29V18Z" fill="#FFFFFF" />
    <path d="M37 18C37 15.8 35.2 14 33 14H24.5V33H33C35.2 33 37 31.2 37 29V18Z" fill="#FFF5E6" />
    <path d="M11 29C11 31.2 12.8 33 15 33H24H33C35.2 33 37 31.2 37 29V32.5C37 34.4 35.4 36 33.5 36H14.5C12.6 36 11 34.4 11 32.5V29Z" fill="url(#cb-book)" />
    <line x1="24" y1="14" x2="24" y2="33" stroke="#D9CBF4" strokeWidth="2" />
    <line x1="14.5" y1="19" x2="21" y2="19" stroke="#A9D8F2" strokeWidth="2" strokeLinecap="round" />
    <line x1="14.5" y1="23.5" x2="20" y2="23.5" stroke="#D9CBF4" strokeWidth="2" strokeLinecap="round" />
    <line x1="27" y1="19" x2="33.5" y2="19" stroke="#A9D8F2" strokeWidth="2" strokeLinecap="round" />
    <line x1="27" y1="23.5" x2="32" y2="23.5" stroke="#FFC9A8" strokeWidth="2" strokeLinecap="round" />
    {/* Cute sparkle */}
    <path d="M37.5 8L38.6 10.9L41.5 12L38.6 13.1L37.5 16L36.4 13.1L33.5 12L36.4 10.9L37.5 8Z" fill="#FFFFFF" />
  </svg>
);

export const CampusCornerIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 240 135" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky-patch" x1="0" y1="0" x2="240" y2="135">
        <stop offset="0%" stopColor="#A9D8F2" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#D9CBF4" stopOpacity="0.25" />
      </linearGradient>
      <linearGradient id="lawn" x1="120" y1="82" x2="120" y2="132">
        <stop offset="0%" stopColor="#A9DDBD" />
        <stop offset="100%" stopColor="#56B985" />
      </linearGradient>
    </defs>
    {/* Ground & pathway */}
    <ellipse cx="120" cy="112" rx="108" ry="20" fill="url(#lawn)" />
    <path d="M108 102L90 131H150L132 102H108Z" fill="#FFF5E6" />
    <path d="M112 106L100 128H140L128 106H112Z" fill="#FFE69A" fillOpacity="0.55" />

    {/* Left cozy tree */}
    <rect x="33" y="80" width="6" height="24" rx="3" fill="#8C6249" />
    <circle cx="36" cy="70" r="18" fill="#56B985" />
    <circle cx="29" cy="64" r="11" fill="#A9DDBD" />
    <circle cx="44" cy="75" r="10" fill="#46A171" />

    {/* Right cozy trees */}
    <rect x="198" y="83" width="6" height="22" rx="3" fill="#8C6249" />
    <circle cx="201" cy="72" r="16" fill="#56B985" />
    <circle cx="194" cy="67" r="10" fill="#A9DDBD" />

    {/* Main Library Building */}
    <rect x="64" y="45" width="112" height="60" rx="8" fill="#FFF5E6" stroke="#E8D8C3" strokeWidth="1.5" />
    {/* Left & right wings */}
    <rect x="52" y="60" width="22" height="45" rx="5" fill="#FDE8CE" />
    <rect x="166" y="60" width="22" height="45" rx="5" fill="#FDE8CE" />
    {/* Roof */}
    <path d="M58 47L120 18L182 47H58Z" fill="#FFC9A8" stroke="#E8A582" strokeWidth="1.5" />
    <path d="M74 47L120 25L166 47H74Z" fill="#FFE69A" />
    {/* Clock pediment */}
    <circle cx="120" cy="39" r="6" fill="#FFFFFF" stroke="#356B91" strokeWidth="1.5" />
    <path d="M120 36V39.5L122.5 40.5" stroke="#356B91" strokeWidth="1.3" strokeLinecap="round" />

    {/* Warm glowing windows */}
    {[77, 94, 134, 151].map((x) => (
      <g key={x}>
        <rect x={x} y="56" width="11" height="16" rx="5.5" fill="#FFE69A" stroke="#356B91" strokeWidth="1.2" />
        <rect x={x} y="78" width="11" height="16" rx="3" fill="#A9D8F2" stroke="#356B91" strokeWidth="1.2" />
      </g>
    ))}

    {/* Grand Entrance Arch */}
    <path d="M111 105V81C111 76 115 72 120 72C125 72 129 76 129 81V105H111Z" fill="#356B91" />
    <path d="M114 105V82C114 78.7 116.7 76 120 76C123.3 76 126 78.7 126 82V105H114Z" fill="#FFE69A" />

    {/* Tiny student walking on path */}
    <circle cx="152" cy="107" r="4" fill="#FFC9A8" />
    <path d="M148 112C148 110 156 110 156 112L157 121H147L148 112Z" fill="#356B91" />
    <rect x="145" y="112" width="4" height="6" rx="1.5" fill="#D9CBF4" />
  </svg>
);

export const WelcomeExplorerIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <motion.svg
    viewBox="0 0 320 220"
    className={className}
    fill="none"
    aria-hidden="true"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <defs>
      <linearGradient id="desk-top" x1="40" y1="150" x2="280" y2="210">
        <stop offset="0%" stopColor="#FFE8CA" />
        <stop offset="100%" stopColor="#F5C99A" />
      </linearGradient>
      <linearGradient id="hoodie" x1="120" y1="95" x2="195" y2="165">
        <stop offset="0%" stopColor="#D9CBF4" />
        <stop offset="100%" stopColor="#9E8AE0" />
      </linearGradient>
    </defs>

    {/* Soft background aura */}
    <circle cx="165" cy="105" r="88" fill="#FFF5E6" fillOpacity="0.65" />
    <circle cx="242" cy="58" r="24" fill="#FFE69A" fillOpacity="0.5" />

    {/* Plant on right */}
    <motion.g
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M258 135L264 166H284L290 135H258Z" fill="#FFC9A8" />
      <ellipse cx="274" cy="135" rx="16" ry="4" fill="#E8A582" />
      <path d="M274 134C274 115 262 104 252 106C255 120 264 128 274 134Z" fill="#56B985" />
      <path d="M274 134C274 112 287 98 298 103C294 118 283 128 274 134Z" fill="#A9DDBD" />
      <path d="M274 134C271 110 274 92 276 86C282 102 280 120 274 134Z" fill="#56B985" />
    </motion.g>

    {/* Stacked books on right */}
    <rect x="218" y="148" width="54" height="14" rx="4" fill="#A9D8F2" stroke="#356B91" strokeWidth="1.5" />
    <rect x="223" y="135" width="46" height="13" rx="4" fill="#FFC9A8" stroke="#D98B62" strokeWidth="1.5" />
    <rect x="227" y="123" width="40" height="12" rx="4" fill="#FFE69A" stroke="#D9AE4E" strokeWidth="1.5" />

    {/* Cute Student Character */}
    {/* Hair back */}
    <ellipse cx="160" cy="70" rx="34" ry="34" fill="#5B3D31" />
    {/* Torso hoodie */}
    <path d="M116 158C116 126 135 108 160 108C185 108 204 126 204 158H116Z" fill="url(#hoodie)" />
    {/* Collar */}
    <path d="M142 112C148 122 172 122 178 112" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
    {/* Face */}
    <circle cx="160" cy="74" r="26" fill="#FFDCC4" />
    {/* Bangs */}
    <path d="M133 68C136 50 154 44 170 47C182 50 187 60 187 70C178 60 166 56 155 61C146 65 140 67 133 68Z" fill="#5B3D31" />
    {/* Happy eyes & rosy cheeks */}
    <path d="M146 76C148 73 152 73 154 76" stroke="#283746" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M166 76C168 73 172 73 174 76" stroke="#283746" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="143" cy="82" r="4" fill="#FFA69E" fillOpacity="0.65" />
    <circle cx="177" cy="82" r="4" fill="#FFA69E" fillOpacity="0.65" />
    <path d="M155 85C158 88 162 88 165 85" stroke="#D97268" strokeWidth="2.2" strokeLinecap="round" />

    {/* Pastel Pink/Lavender Headphones */}
    <path d="M130 74C130 50 144 38 160 38C176 38 190 50 190 74" stroke="#D9CBF4" strokeWidth="6" strokeLinecap="round" />
    <rect x="123" y="64" width="12" height="22" rx="6" fill="#FFC9A8" stroke="#FFFFFF" strokeWidth="1.5" />
    <rect x="185" y="64" width="12" height="22" rx="6" fill="#FFC9A8" stroke="#FFFFFF" strokeWidth="1.5" />

    {/* Desk Surface */}
    <rect x="30" y="158" width="265" height="20" rx="10" fill="url(#desk-top)" stroke="#E3B382" strokeWidth="1.5" />
    <rect x="44" y="178" width="235" height="26" rx="4" fill="#F2C89C" fillOpacity="0.45" />

    {/* Laptop on desk */}
    <path d="M122 118H198L192 158H128L122 118Z" fill="#FFFFFF" stroke="#356B91" strokeWidth="2" />
    <circle cx="160" cy="137" r="5" fill="#A9D8F2" />
    <rect x="116" y="154" width="88" height="5" rx="2.5" fill="#D5E3EE" />

    {/* Warm coffee mug */}
    <rect x="74" y="138" width="22" height="20" rx="5" fill="#FFFFFF" stroke="#FFC9A8" strokeWidth="2" />
    <path d="M96 143C101 143 101 153 96 153" stroke="#FFC9A8" strokeWidth="2.5" strokeLinecap="round" />
    <motion.path
      d="M81 132C80 128 84 125 83 121"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
      animate={{ opacity: [0.3, 0.9, 0.3], y: [0, -3, 0] }}
      transition={{ duration: 2.5, repeat: Infinity }}
    />
    <motion.path
      d="M89 132C88 128 92 125 91 121"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
      animate={{ opacity: [0.2, 0.8, 0.2], y: [0, -4, 0] }}
      transition={{ duration: 2.8, delay: 0.4, repeat: Infinity }}
    />

    {/* Floating sparkle stars */}
    <motion.path
      d="M82 54L84.5 60.5L91 63L84.5 65.5L82 72L79.5 65.5L73 63L79.5 60.5L82 54Z"
      fill="#FFE69A"
      animate={{ scale: [0.9, 1.15, 0.9], rotate: [0, 8, 0] }}
      transition={{ duration: 3, repeat: Infinity }}
    />
  </motion.svg>
);

export const CheeringExplorerIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <motion.svg
    viewBox="0 0 180 175"
    className={className}
    fill="none"
    aria-hidden="true"
    initial={{ scale: 0.94, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ duration: 0.4 }}
  >
    <ellipse cx="90" cy="156" rx="54" ry="11" fill="#D9CBF4" fillOpacity="0.45" />
    {/* Backpack */}
    <rect x="46" y="76" width="26" height="38" rx="10" fill="#356B91" />
    <rect x="50" y="88" width="16" height="14" rx="4" fill="#A9D8F2" />
    {/* Legs */}
    <rect x="74" y="122" width="12" height="28" rx="6" fill="#356B91" />
    <rect x="94" y="122" width="12" height="28" rx="6" fill="#356B91" />
    <ellipse cx="78" cy="152" rx="9" ry="5" fill="#283746" />
    <ellipse cx="102" cy="152" rx="9" ry="5" fill="#283746" />
    {/* Torso */}
    <rect x="65" y="74" width="50" height="52" rx="18" fill="#A9D8F2" stroke="#356B91" strokeWidth="2" />
    {/* Cheering raised arm */}
    <motion.path
      d="M112 86L136 52"
      stroke="#FFDCC4"
      strokeWidth="12"
      strokeLinecap="round"
      animate={{ rotate: [-4, 6, -4] }}
      style={{ transformOrigin: '112px 86px' }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
    />
    {/* Other arm */}
    <path d="M68 88L54 106" stroke="#FFDCC4" strokeWidth="11" strokeLinecap="round" />
    {/* Head */}
    <circle cx="90" cy="52" r="24" fill="#FFDCC4" />
    <path d="M66 48C66 32 78 24 92 24C106 24 115 33 114 48C105 40 94 38 82 42C75 44 70 46 66 48Z" fill="#4A3228" />
    {/* Happy Eyes & Big Smile */}
    <circle cx="81" cy="52" r="3" fill="#283746" />
    <circle cx="99" cy="52" r="3" fill="#283746" />
    <circle cx="75" cy="59" r="3.5" fill="#FFA69E" fillOpacity="0.65" />
    <circle cx="105" cy="59" r="3.5" fill="#FFA69E" fillOpacity="0.65" />
    <path d="M83 61C87 66 93 66 97 61" stroke="#D97268" strokeWidth="2.5" strokeLinecap="round" />
    {/* Floating Star */}
    <motion.path
      d="M145 25L148 33L156 36L148 39L145 47L142 39L134 36L142 33L145 25Z"
      fill="#FFE69A"
      animate={{ y: [0, -5, 0], rotate: [0, 15, 0] }}
      transition={{ duration: 2.6, repeat: Infinity }}
    />
  </motion.svg>
);

export const LibrarianManagerIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 280 180" className={className} fill="none" aria-hidden="true">
    {/* Bookshelf background */}
    <rect x="175" y="18" width="90" height="128" rx="8" fill="#FFE8CA" stroke="#DFB484" strokeWidth="2" />
    <rect x="183" y="28" width="74" height="28" rx="4" fill="#FFF5E6" />
    <rect x="183" y="64" width="74" height="28" rx="4" fill="#FFF5E6" />
    <rect x="183" y="100" width="74" height="28" rx="4" fill="#FFF5E6" />
    {/* Colored book spines */}
    {[188, 197, 206, 217, 227, 238].map((x, idx) => (
      <rect
        key={x}
        x={x}
        y="33"
        width="7"
        height="21"
        rx="2"
        fill={['#356B91', '#56B985', '#FFC9A8', '#D9CBF4', '#FFE69A', '#E87979'][idx]}
      />
    ))}
    {[190, 200, 212, 222, 234].map((x, idx) => (
      <rect
        key={x}
        x={x}
        y="69"
        width="8"
        height="21"
        rx="2"
        fill={['#A9D8F2', '#F0B95C', '#356B91', '#A9DDBD', '#D9CBF4'][idx]}
      />
    ))}

    {/* Friendly Librarian Character */}
    <ellipse cx="105" cy="162" rx="68" ry="12" fill="#A9D8F2" fillOpacity="0.35" />
    {/* Hair bun & head */}
    <circle cx="105" cy="34" r="11" fill="#5D3E31" />
    <circle cx="105" cy="58" r="24" fill="#FFDCC4" />
    <path d="M81 56C82 39 95 32 110 34C122 36 129 45 129 56C121 48 112 45 104 47C94 49 87 52 81 56Z" fill="#5D3E31" />
    {/* Glasses */}
    <circle cx="96" cy="59" r="6.5" stroke="#356B91" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.3" />
    <circle cx="114" cy="59" r="6.5" stroke="#356B91" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.3" />
    <line x1="102.5" y1="59" x2="107.5" y2="59" stroke="#356B91" strokeWidth="2" />
    <circle cx="96" cy="59" r="2" fill="#283746" />
    <circle cx="114" cy="59" r="2" fill="#283746" />
    <path d="M100 69C103 72 107 72 110 69" stroke="#D97268" strokeWidth="2.2" strokeLinecap="round" />

    {/* Cardigan & Shirt */}
    <path d="M68 134C68 100 84 84 105 84C126 84 142 100 142 134H68Z" fill="#356B91" />
    <path d="M96 86L105 112L114 86" fill="#FFF5E6" />
    {/* Holding Tablet */}
    <rect x="85" y="108" width="52" height="36" rx="6" fill="#FFFFFF" stroke="#283746" strokeWidth="2" />
    <rect x="91" y="114" width="40" height="24" rx="3" fill="#A9D8F2" fillOpacity="0.55" />
    <circle cx="101" cy="126" r="4" fill="#56B985" />
    <rect x="109" y="121" width="16" height="3" rx="1.5" fill="#356B91" />
    <rect x="109" y="127" width="12" height="3" rx="1.5" fill="#56B985" />
  </svg>
);

export const CozyDeskCornerPreview: React.FC<{ facilities: SeatFacilities; seatNumber: string }> = ({
  facilities,
  seatNumber,
}) => (
  <svg viewBox="0 0 260 155" className="w-full h-full" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="wall-cream" x1="0" y1="0" x2="260" y2="155">
        <stop offset="0%" stopColor="#FFF5E6" />
        <stop offset="100%" stopColor="#F4E8D6" />
      </linearGradient>
      <linearGradient id="win-sky" x1="0" y1="0" x2="0" y2="90">
        <stop offset="0%" stopColor="#A9D8F2" />
        <stop offset="100%" stopColor="#E1F3FC" />
      </linearGradient>
    </defs>

    {/* Warm room walls & wooden floor */}
    <rect width="260" height="155" rx="12" fill="url(#wall-cream)" />
    <path d="M0 112H260V155H0V112Z" fill="#F0D4B2" />

    {/* Sunlit Window (highlighted when window facility is true) */}
    <g opacity={facilities.window ? 1 : 0.45}>
      <rect x="18" y="14" width="88" height="72" rx="8" fill="url(#win-sky)" stroke="#D9B896" strokeWidth="3" />
      <line x1="62" y1="14" x2="62" y2="86" stroke="#FFFFFF" strokeWidth="2.5" />
      <line x1="18" y1="50" x2="106" y2="50" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Outdoor foliage silhouette */}
      <circle cx="36" cy="74" r="14" fill="#A9DDBD" />
      <circle cx="54" cy="78" r="10" fill="#56B985" />
      <circle cx="84" cy="75" r="12" fill="#A9DDBD" />
      {/* Sunbeam */}
      {facilities.window && (
        <polygon points="18,86 106,86 146,155 40,155" fill="#FFE69A" fillOpacity="0.22" />
      )}
    </g>

    {/* Wall shelf with books & plant */}
    <rect x="148" y="34" width="90" height="6" rx="3" fill="#D5A678" />
    <rect x="155" y="16" width="8" height="18" rx="2" fill="#356B91" />
    <rect x="165" y="19" width="7" height="15" rx="2" fill="#56B985" />
    <rect x="174" y="15" width="9" height="19" rx="2" fill="#FFC9A8" />
    <circle cx="215" cy="24" r="7" fill="#56B985" />
    <rect x="210" y="26" width="10" height="8" rx="2" fill="#E8A582" />

    {/* Study Desk */}
    <rect x="44" y="92" width="152" height="12" rx="4" fill="#E6B88A" stroke="#C89362" strokeWidth="1.5" />
    <rect x="54" y="104" width="8" height="36" rx="2" fill="#C89362" />
    <rect x="178" y="104" width="8" height="36" rx="2" fill="#C89362" />

    {/* Desk Lamp */}
    <rect x="64" y="88" width="16" height="4" rx="2" fill="#356B91" />
    <path d="M72 88L68 68L82 60" stroke="#356B91" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M77 56L92 63L81 71L77 56Z" fill="#FFE69A" stroke="#356B91" strokeWidth="1.5" />
    <polygon points="81,71 92,63 114,92 64,92" fill="#FFE69A" fillOpacity="0.28" />

    {/* Laptop & Notebook on desk */}
    <rect x="112" y="72" width="38" height="20" rx="3" fill="#FFFFFF" stroke="#356B91" strokeWidth="2" />
    <rect x="108" y="90" width="46" height="3" rx="1.5" fill="#A9D8F2" />
    <rect x="160" y="86" width="22" height="6" rx="2" fill="#D9CBF4" />

    {/* Power Outlet Indicator */}
    {facilities.power && (
      <g>
        <rect x="208" y="74" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#56B985" strokeWidth="1.8" />
        <circle cx="214" cy="83" r="1.5" fill="#283746" />
        <circle cx="220" cy="83" r="1.5" fill="#283746" />
      </g>
    )}

    {/* Cozy Ergonomic Green Chair */}
    <rect x="104" y="96" width="36" height="32" rx="10" fill="#56B985" stroke="#3C8F64" strokeWidth="1.5" />
    <rect x="100" y="124" width="44" height="8" rx="4" fill="#A9DDBD" />
    <line x1="122" y1="132" x2="122" y2="146" stroke="#283746" strokeWidth="3" />
    <line x1="109" y1="146" x2="135" y2="146" stroke="#283746" strokeWidth="3" strokeLinecap="round" />

    {/* Seat badge */}
    <rect x="12" y="122" width="52" height="20" rx="10" fill="#356B91" />
    <text x="38" y="135.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Nunito, sans-serif">
      {seatNumber}
    </text>
  </svg>
);

export const BookingCelebrationIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <motion.svg
    viewBox="0 0 220 150"
    className={className}
    fill="none"
    aria-hidden="true"
    initial={{ scale: 0.85, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
  >
    <circle cx="110" cy="78" r="62" fill="#A9DDBD" fillOpacity="0.28" />
    {/* Confetti pieces */}
    <motion.circle cx="42" cy="42" r="5" fill="#FFE69A" animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity }} />
    <motion.rect x="170" y="34" width="9" height="9" rx="2" fill="#FFC9A8" animate={{ rotate: [0, 45, 0] }} transition={{ duration: 2.5, repeat: Infinity }} />
    <motion.circle cx="182" cy="88" r="4" fill="#D9CBF4" animate={{ y: [0, 5, 0] }} transition={{ duration: 2.2, repeat: Infinity }} />
    <motion.circle cx="34" cy="96" r="4.5" fill="#A9D8F2" animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4, repeat: Infinity }} />

    {/* Celebrating Explorer */}
    <rect x="85" y="74" width="50" height="48" rx="18" fill="#56B985" />
    <motion.path
      d="M86 88L60 56"
      stroke="#FFDCC4"
      strokeWidth="11"
      strokeLinecap="round"
      animate={{ rotate: [-5, 5, -5] }}
      style={{ transformOrigin: '86px 88px' }}
      transition={{ duration: 1.4, repeat: Infinity }}
    />
    <motion.path
      d="M134 88L160 56"
      stroke="#FFDCC4"
      strokeWidth="11"
      strokeLinecap="round"
      animate={{ rotate: [5, -5, 5] }}
      style={{ transformOrigin: '134px 88px' }}
      transition={{ duration: 1.4, repeat: Infinity }}
    />
    <circle cx="110" cy="52" r="23" fill="#FFDCC4" />
    <path d="M87 48C88 33 100 25 112 26C124 27 132 36 132 48C123 41 114 39 102 42C95 44 91 46 87 48Z" fill="#4A3228" />
    <path d="M99 52C101 49 104 49 106 52" stroke="#283746" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M114 52C116 49 119 49 121 52" stroke="#283746" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M103 61C107 66 113 66 117 61" stroke="#D97268" strokeWidth="2.5" strokeLinecap="round" />

    {/* Golden ticket held up */}
    <rect x="148" y="34" width="32" height="22" rx="6" fill="#FFE69A" stroke="#F0B95C" strokeWidth="2" />
    <path d="M158 45L162 49L170 41" stroke="#356B91" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </motion.svg>
);

export const CozyEmptyStateIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 120" className={className} fill="none" aria-hidden="true">
    <ellipse cx="90" cy="104" rx="68" ry="11" fill="#A9D8F2" fillOpacity="0.3" />
    <rect x="48" y="42" width="84" height="54" rx="16" fill="#FFF5E6" stroke="#E5D4BE" strokeWidth="2" />
    <rect x="62" y="54" width="56" height="12" rx="6" fill="#A9D8F2" />
    <rect x="68" y="70" width="44" height="10" rx="5" fill="#D9CBF4" />
    <circle cx="144" cy="40" r="14" fill="#FFE69A" />
    <path d="M140 37L144 41L149 35" stroke="#356B91" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const BadgeEmblem: React.FC<{
  iconKey: AchievementBadge['iconKey'];
  unlocked: boolean;
  size?: number;
}> = ({ iconKey, unlocked, size = 56 }) => {
  const palette: Record<AchievementBadge['iconKey'], { bg: string; ring: string; accent: string }> = {
    'first-booking': { bg: '#FFE69A', ring: '#F0B95C', accent: '#356B91' },
    'early-bird':    { bg: '#A9DDBD', ring: '#56B985', accent: '#356B91' },
    'streak-5':      { bg: '#FFC9A8', ring: '#E87979', accent: '#B8472F' },
    'explorer':      { bg: '#A9D8F2', ring: '#356B91', accent: '#283746' },
    'champion':      { bg: '#D9CBF4', ring: '#8A6AD8', accent: '#356B91' },
    'consistent':    { bg: '#FFF5E6', ring: '#F0B95C', accent: '#356B91' },
    'scholar':       { bg: '#A9DDBD', ring: '#56B985', accent: '#283746' },
    'master':        { bg: '#FFE69A', ring: '#D98E2B', accent: '#356B91' },
  };
  const colors = unlocked
    ? palette[iconKey]
    : { bg: '#E9EEF4', ring: '#C4CDD8', accent: '#8592A2' };

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        fill={colors.bg}
        stroke={colors.ring}
        strokeWidth="3"
      />
      <circle cx="32" cy="32" r="15" fill="#FFFFFF" fillOpacity={unlocked ? 0.72 : 0.45} />
      {iconKey === 'first-booking' && (
        <path d="M32 20L35.5 27.5L43.5 28.5L37.5 34L39 42L32 38L25 42L26.5 34L20.5 28.5L28.5 27.5L32 20Z" fill={colors.ring} />
      )}
      {iconKey === 'early-bird' && (
        <path d="M24 34C24 28.5 28 24 33 24C37 24 41 27 42 31H24V34ZM21 37H43" stroke={colors.accent} strokeWidth="2.6" strokeLinecap="round" />
      )}
      {iconKey === 'streak-5' && (
        <path d="M33 20C33 20 41 26 41 33C41 38 37 42 32 42C27 42 23 38 23 33C23 29 25 26 28 24C28 28 31 29 31 29C31 25 33 20 33 20Z" fill={colors.accent} />
      )}
      {iconKey === 'explorer' && (
        <path d="M32 21L38 32L32 43L26 32L32 21Z" fill={colors.ring} stroke={colors.accent} strokeWidth="1.5" />
      )}
      {(iconKey === 'champion' || iconKey === 'consistent' || iconKey === 'scholar' || iconKey === 'master') && (
        unlocked ? (
          <path d="M24 36L26 26L32 30L38 26L40 36H24Z" fill={colors.ring} stroke={colors.accent} strokeWidth="1.5" />
        ) : (
          <g>
            <rect x="25" y="30" width="14" height="11" rx="3" fill="#A3AAB4" />
            <path d="M28 30V27C28 24.8 29.8 23 32 23C34.2 23 36 24.8 36 27V30" stroke="#8592A2" strokeWidth="2.5" />
          </g>
        )
      )}
    </svg>
  );
};
