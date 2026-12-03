import React from 'react';

/**
 * Quiet Luxury + Scandinavian Minimalism + Modern Heritage Visual System
 * Colours:
 * - Forest Green: #193B32
 * - Deep Olive:   #30483B
 * - Warm Ivory:   #F7F5EF
 * - Champagne Gold: #C5A46D
 * - Soft Sage:    #DCE7DC
 */

export const ArchitecturalLogoMark: React.FC<{ size?: number; darkSurface?: boolean }> = ({
  size = 38,
  darkSurface = true,
}) => (
  <svg width={size} height={size} viewBox="0 0 42 42" fill="none" aria-hidden="true">
    <rect
      x="1.5"
      y="1.5"
      width="39"
      height="39"
      rx="10"
      fill={darkSurface ? '#15322A' : '#193B32'}
      stroke="#C5A46D"
      strokeWidth="1.25"
    />
    {/* Open heritage book silhouette in champagne gold & warm ivory */}
    <path
      d="M21 15C18.2 13.4 14.3 13 10.5 14V27.5C14.3 26.5 18.2 27 21 28.8C23.8 27 27.7 26.5 31.5 27.5V14C27.7 13 23.8 13.4 21 15Z"
      stroke="#C5A46D"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 15V28.8"
      stroke="#F7F5EF"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
    <path
      d="M14 18.2C15.8 17.9 17.5 18.1 19 18.8"
      stroke="#DCE7DC"
      strokeOpacity="0.8"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M28 18.2C26.2 17.9 24.5 18.1 23 18.8"
      stroke="#DCE7DC"
      strokeOpacity="0.8"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

export const ArchitecturalLibraryHeroVisual: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div className={`relative overflow-hidden bg-[#193B32] ${className}`}>
    <img
      src="/assets/luxury-library-hero.jpg"
      alt="Lovely Professional University modern architectural library interior with curved oak bookshelves and natural daylight"
      className="h-full w-full object-cover object-center"
      loading="eager"
    />
  </div>
);

export const ArchitecturalCadDeskPreview: React.FC<{
  seatNumber: string;
  hasWindow: boolean;
  hasPower: boolean;
  isQuiet: boolean;
  isGroup: boolean;
}> = ({ seatNumber, isGroup }) => (
  <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#193B32]">
    <img
      src={isGroup ? '/assets/luxury-collab-zone.jpg' : '/assets/luxury-seat-nook.jpg'}
      alt={`Study desk view for seat ${seatNumber}`}
      className="h-full w-full object-cover object-center"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-[#193B32]/70 via-transparent to-transparent" />
    <span className="absolute bottom-2.5 left-3 rounded-full border border-[#C5A46D]/50 bg-[#193B32]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#F7F5EF] backdrop-blur-xs">
      Seat {seatNumber}
    </span>
  </div>
);

export const BotanicalSidebarAccent: React.FC = () => (
  <svg
    viewBox="0 0 180 96"
    className="pointer-events-none w-full opacity-35 select-none"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M14 96C20 68 38 45 64 30"
      stroke="#C5A46D"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M42 96C50 74 66 56 88 46"
      stroke="#DCE7DC"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    <ellipse cx="44" cy="48" rx="13" ry="6" transform="rotate(-32 44 48)" fill="#30483B" stroke="#C5A46D" strokeOpacity="0.45" />
    <ellipse cx="64" cy="30" rx="14" ry="6.5" transform="rotate(-18 64 30)" fill="#30483B" stroke="#C5A46D" strokeOpacity="0.45" />
    <ellipse cx="88" cy="46" rx="12" ry="5.5" transform="rotate(14 88 46)" fill="#30483B" stroke="#DCE7DC" strokeOpacity="0.35" />
    <ellipse cx="32" cy="70" rx="11" ry="5" transform="rotate(-48 32 70)" fill="#30483B" stroke="#DCE7DC" strokeOpacity="0.35" />
  </svg>
);
