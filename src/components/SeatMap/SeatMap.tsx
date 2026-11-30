import React, { useState, useRef } from 'react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Seat, SeatPreferenceFilter } from '../../types/seatFinder';

// ── Status colour map ──────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  available:   { bg: '#D1FAE5', border: '#3E8064', text: '#1D5C46' },
  occupied:    { bg: '#FEE2E2', border: '#B95B5B', text: '#7C2D12' },
  reserved:    { bg: '#FEF3C7', border: '#C28B39', text: '#78350F' },
  unavailable: { bg: '#F3F4F6', border: '#858D98', text: '#4B5563' },
};

// ── Seat Cell ──────────────────────────────────────────────────────────────
interface SeatCellProps {
  seat: Seat;
  isSelected: boolean;
  onClick: (seat: Seat) => void;
}

function SeatCell({ seat, isSelected, onClick }: SeatCellProps) {
  const [hovered, setHovered] = useState(false);
  const colors = STATUS_COLORS[seat.status] || STATUS_COLORS.unavailable;

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {/* Hover tooltip */}
      {hovered && (
        <div style={{
          position: 'absolute',
          bottom: '110%',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#202B36',
          color: '#fff',
          fontSize: '11px',
          padding: '5px 8px',
          borderRadius: '5px',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex: 100,
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          <div style={{ fontWeight: 600 }}>{seat.seatNumber}</div>
          <div style={{ textTransform: 'capitalize', color: '#94A3B8' }}>{seat.status}</div>
          {seat.facilities.power && <div>⚡ Power</div>}
          {seat.facilities.window && <div>🪟 Window</div>}
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            border: '5px solid transparent',
            borderTopColor: '#202B36',
          }} />
        </div>
      )}

      <button
        onClick={() => onClick(seat)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        disabled={seat.status === 'unavailable'}
        aria-label={`Seat ${seat.seatNumber} — ${seat.status}`}
        aria-pressed={isSelected}
        style={{
          width: 44,
          height: 44,
          borderRadius: 8,
          border: isSelected
            ? '2.5px solid #17324D'
            : `2px solid ${colors.border}`,
          background: isSelected ? '#17324D' : colors.bg,
          color: isSelected ? '#fff' : colors.text,
          fontSize: 11,
          fontWeight: 700,
          cursor: seat.status === 'unavailable' ? 'not-allowed' : 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.15s ease',
          boxShadow: isSelected
            ? '0 0 0 3px rgba(23,50,77,0.25)'
            : hovered && seat.status !== 'unavailable'
              ? '0 2px 8px rgba(0,0,0,0.12)'
              : '0 1px 3px rgba(0,0,0,0.06)',
          transform: isSelected ? 'scale(1.08)' : hovered && seat.status !== 'unavailable' ? 'scale(1.05)' : 'scale(1)',
          opacity: seat.status === 'unavailable' ? 0.45 : 1,
          lineHeight: 1.1,
          fontFamily: 'Inter, sans-serif',
          letterSpacing: '-0.3px',
          gap: 0,
          padding: 0,
          position: 'relative',
        }}
      >
        {/* Chair icon on top */}
        <div style={{ fontSize: 10, lineHeight: 1 }}>🪑</div>
        <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.2 }}>{seat.seatNumber}</div>
        {seat.facilities.power && (
          <div style={{ fontSize: 8, opacity: 0.7, lineHeight: 1 }}>⚡</div>
        )}
      </button>
    </div>
  );
}

// ── Main SeatMap Component ─────────────────────────────────────────────────
interface SeatMapProps {
  floorId: string;
  selectedZoneId?: string | null;
  filter?: SeatPreferenceFilter;
  onSeatClick?: (seat: Seat) => void;
  adminMode?: boolean;
}

export default function SeatMap({ floorId, selectedZoneId, filter, onSeatClick, adminMode }: SeatMapProps) {
  const { getZonesByFloor, getSeatsByZone, selectedSeatId, selectSeat } = useSeatFinder();
  const zones = getZonesByFloor(floorId);
  const mapRef = useRef<HTMLDivElement>(null);

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === 'unavailable' && !adminMode) return;
    selectSeat(seat.id === selectedSeatId ? null : seat.id);
    onSeatClick?.(seat);
  };

  const displayZones = selectedZoneId
    ? zones.filter(z => z.id === selectedZoneId)
    : zones;

  return (
    <div>
      {/* Disclaimer */}
      <div style={{
        background: '#F7F8FA',
        border: '1px solid #E1E6EB',
        borderRadius: 8,
        padding: '8px 14px',
        marginBottom: 16,
        fontSize: 12,
        color: '#687586',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}>
        <span>ℹ️</span>
        <span>Illustrative seat layout. Not the verified actual library floor plan. Availability is indicative only.</span>
      </div>

      {/* Zone grid */}
      <div ref={mapRef} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {displayZones.map(zone => {
          const seats = getSeatsByZone(zone.id, filter);
          if (seats.length === 0 && filter && Object.values(filter).some(Boolean)) return null;

          // Group by row
          const rows: Record<number, Seat[]> = {};
          seats.forEach(s => {
            if (!rows[s.row]) rows[s.row] = [];
            rows[s.row].push(s);
          });
          const sortedRows = Object.entries(rows).sort(([a], [b]) => Number(a) - Number(b));

          const avail = seats.filter(s => s.status === 'available').length;

          return (
            <div key={zone.id} style={{
              background: zone.color,
              border: '1.5px solid',
              borderColor: selectedZoneId === zone.id ? '#17324D' : '#E1E6EB',
              borderRadius: 12,
              padding: '16px 18px',
              transition: 'border-color 0.2s',
            }}>
              {/* Zone header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      background: '#17324D',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 13,
                      fontFamily: 'Inter, sans-serif',
                    }}>{zone.code}</span>
                    <span style={{ fontWeight: 600, fontSize: 14, color: '#202B36', fontFamily: 'Inter, sans-serif' }}>{zone.name}</span>
                  </div>
                  <p style={{ fontSize: 12, color: '#687586', marginTop: 3, marginBottom: 0, fontFamily: 'Inter, sans-serif' }}>{zone.description}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: avail > 0 ? '#3E8064' : '#B95B5B',
                    fontFamily: 'Inter, sans-serif',
                  }}>
                    {avail} / {seats.length} available
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {zone.isQuiet && <Tag>Quiet</Tag>}
                    {zone.allowsLaptops && <Tag>Laptop ✓</Tag>}
                    {zone.allowsGroups && <Tag>Groups ✓</Tag>}
                  </div>
                </div>
              </div>

              {/* Seats grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {sortedRows.map(([rowNum, rowSeats]) => (
                  <div key={rowNum} style={{
                    display: 'flex',
                    gap: 8,
                    padding: '8px 12px',
                    background: 'rgba(255,255,255,0.65)',
                    borderRadius: 8,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}>
                    <span style={{ fontSize: 11, color: '#858D98', fontFamily: 'Inter, sans-serif', minWidth: 48 }}>
                      Row {Number(rowNum) + 1}
                    </span>
                    {/* Aisle gap */}
                    <div style={{ width: 12, height: 1 }} />
                    {rowSeats.sort((a, b) => a.col - b.col).map(seat => (
                      <SeatCell
                        key={seat.id}
                        seat={seat}
                        isSelected={seat.id === selectedSeatId}
                        onClick={handleSeatClick}
                      />
                    ))}
                  </div>
                ))}
                {seats.length === 0 && (
                  <div style={{ padding: '12px 0', textAlign: 'center', color: '#858D98', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>
                    No seats match the current filter.
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {displayZones.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: '#858D98', fontSize: 14, fontFamily: 'Inter, sans-serif' }}>
            No zones configured for this floor.
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        gap: 16,
        flexWrap: 'wrap',
        marginTop: 20,
        padding: '12px 16px',
        background: '#fff',
        border: '1px solid #E1E6EB',
        borderRadius: 8,
        alignItems: 'center',
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#687586', fontFamily: 'Inter, sans-serif' }}>Legend:</span>
        {Object.entries(STATUS_COLORS).map(([status, colors]) => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{
              width: 14, height: 14, borderRadius: 3,
              background: colors.bg, border: `2px solid ${colors.border}`,
            }} />
            <span style={{ fontSize: 12, color: '#687586', textTransform: 'capitalize', fontFamily: 'Inter, sans-serif' }}>{status}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 14, height: 14, borderRadius: 3, background: '#17324D', border: '2px solid #17324D' }} />
          <span style={{ fontSize: 12, color: '#687586', fontFamily: 'Inter, sans-serif' }}>Selected</span>
        </div>
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 10,
      fontWeight: 600,
      padding: '2px 7px',
      borderRadius: 4,
      background: 'rgba(23,50,77,0.08)',
      color: '#17324D',
      fontFamily: 'Inter, sans-serif',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  );
}
