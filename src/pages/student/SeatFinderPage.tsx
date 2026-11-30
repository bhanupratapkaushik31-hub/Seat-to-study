import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSeatFinder } from '../../context/SeatFinderContext';
import SeatMap from '../../components/SeatMap/SeatMap';
import type { SeatPreferenceFilter } from '../../types/seatFinder';

// ── Utility formatting ─────────────────────────────────────────────────────
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// ── Duration picker options ────────────────────────────────────────────────
const DURATIONS = [
  { label: '30 min', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '1.5 hrs', value: 90 },
  { label: '2 hours', value: 120 },
  { label: '3 hours', value: 180 },
  { label: '4 hours', value: 240 },
];

// ── Preference Chips ───────────────────────────────────────────────────────
const PREFERENCES = [
  { key: 'quiet',  label: '🤫 Quiet',           filter: { quiet: true } },
  { key: 'power',  label: '⚡ Laptop & Power',   filter: { power: true } },
  { key: 'window', label: '🪟 Window Seat',      filter: { window: true } },
  { key: 'group',  label: '👥 Group Discussion', filter: { group: true } },
];

export default function SeatFinderPage() {
  const navigate = useNavigate();
  const {
    floors,
    selectedFloorId, selectedZoneId, selectedSeatId,
    selectFloor, selectZone, selectSeat,
    getSeat, getZone, getZonesByFloor,
    preferenceFilter, setPreferenceFilter,
    createBooking, currentStudentName,
    availableCount, occupiedCount, reservedCount, totalCount,
    findBestSeat,
  } = useSeatFinder();

  const [duration, setDuration] = useState(60);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activePrefs, setActivePrefs] = useState<string[]>([]);

  const sortedFloors = [...floors].filter(f => f.isActive).sort((a, b) => a.order - b.order);
  const selectedSeat = selectedSeatId ? getSeat(selectedSeatId) : null;
  const selectedZoneData = selectedZoneId ? getZone(selectedZoneId) : null;
  const zonesForFloor = selectedFloorId ? getZonesByFloor(selectedFloorId) : [];

  // Open panel when a seat is selected
  useEffect(() => {
    if (selectedSeatId) setPanelOpen(true);
    else setPanelOpen(false);
  }, [selectedSeatId]);

  const handleSeatClick = () => {
    setBookingError(null);
  };

  const handlePrefToggle = (key: string) => {
    setActivePrefs(prev => {
      const isActive = prev.includes(key);
      const next = isActive ? prev.filter(p => p !== key) : [...prev, key];
      // Rebuild combined filter
      const combined: SeatPreferenceFilter = {};
      PREFERENCES.filter(p => next.includes(p.key)).forEach(p => Object.assign(combined, p.filter));
      setPreferenceFilter(combined);
      return next;
    });
  };

  const handleBook = () => {
    if (!selectedSeatId) return;
    setBookingError(null);
    const result = createBooking(selectedSeatId, duration);
    if (result.success && result.booking) {
      navigate(`/student/booking-confirm/${result.booking.id}`);
    } else {
      setBookingError(result.error ?? 'Booking failed.');
    }
  };

  const handleFindMe = () => {
    const best = findBestSeat({ ...preferenceFilter, floorId: selectedFloorId ?? undefined });
    if (best) {
      const zone = getZone(best.zoneId);
      if (zone && zone.floorId !== selectedFloorId) selectFloor(zone.floorId);
      selectZone(best.zoneId);
      selectSeat(best.id);
      setPanelOpen(true);
    }
  };

  const endTime = new Date(Date.now() + duration * 60000);

  return (
    <div style={{ display: 'flex', gap: 0, minHeight: '100%', background: '#F7F8FA', position: 'relative' }}>
      {/* ── Main area ── */}
      <div style={{ flex: 1, padding: '24px 24px 24px 24px', minWidth: 0, overflowX: 'hidden' }}>

        {/* Page header */}
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#202B36', margin: 0, fontFamily: 'Manrope, Inter, sans-serif' }}>
            Find a Seat
          </h1>
          <p style={{ fontSize: 14, color: '#687586', margin: '4px 0 0', fontFamily: 'Inter, sans-serif' }}>
            Select a floor and zone, then click any available seat to book.
          </p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { label: 'Total', value: totalCount, color: '#17324D' },
            { label: 'Available', value: availableCount, color: '#3E8064' },
            { label: 'Occupied', value: occupiedCount, color: '#B95B5B' },
            { label: 'Reserved', value: reservedCount, color: '#C28B39' },
          ].map(stat => (
            <div key={stat.label} style={{
              background: '#fff',
              border: '1px solid #E1E6EB',
              borderRadius: 10,
              padding: '10px 18px',
              minWidth: 90,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: stat.color, fontFamily: 'Inter, sans-serif' }}>{stat.value}</div>
              <div style={{ fontSize: 11, color: '#687586', fontFamily: 'Inter, sans-serif', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}

          {/* Find Me button */}
          <button
            onClick={handleFindMe}
            style={{
              marginLeft: 'auto',
              padding: '10px 20px',
              background: '#17324D',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              whiteSpace: 'nowrap',
            }}
          >
            ✨ Find Me a Seat
          </button>
        </div>

        {/* Preference chips */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#687586', fontFamily: 'Inter, sans-serif', marginRight: 4 }}>Filter by:</span>
          {PREFERENCES.map(pref => (
            <button
              key={pref.key}
              onClick={() => handlePrefToggle(pref.key)}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                border: '1.5px solid',
                borderColor: activePrefs.includes(pref.key) ? '#17324D' : '#E1E6EB',
                background: activePrefs.includes(pref.key) ? '#17324D' : '#fff',
                color: activePrefs.includes(pref.key) ? '#fff' : '#687586',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
                transition: 'all 0.15s',
              }}
            >
              {pref.label}
            </button>
          ))}
          {activePrefs.length > 0 && (
            <button
              onClick={() => { setActivePrefs([]); setPreferenceFilter({}); }}
              style={{
                padding: '6px 12px',
                borderRadius: 20,
                border: '1.5px solid #E1E6EB',
                background: 'transparent',
                color: '#B95B5B',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              ✕ Clear
            </button>
          )}
        </div>

        {/* Floor tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: '#fff', border: '1px solid #E1E6EB', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {sortedFloors.map(floor => (
            <button
              key={floor.id}
              onClick={() => { selectFloor(floor.id); selectZone(null); }}
              style={{
                padding: '8px 20px',
                borderRadius: 7,
                border: 'none',
                background: selectedFloorId === floor.id ? '#17324D' : 'transparent',
                color: selectedFloorId === floor.id ? '#fff' : '#687586',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.15s',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {floor.name}
            </button>
          ))}
        </div>

        {/* Zone filter pills */}
        {zonesForFloor.length > 0 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
            <button
              onClick={() => selectZone(null)}
              style={{
                padding: '5px 14px',
                borderRadius: 6,
                border: '1.5px solid',
                borderColor: !selectedZoneId ? '#17324D' : '#E1E6EB',
                background: !selectedZoneId ? 'rgba(23,50,77,0.08)' : '#fff',
                color: !selectedZoneId ? '#17324D' : '#687586',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              All Zones
            </button>
            {zonesForFloor.map(zone => (
              <button
                key={zone.id}
                onClick={() => selectZone(selectedZoneId === zone.id ? null : zone.id)}
                style={{
                  padding: '5px 14px',
                  borderRadius: 6,
                  border: '1.5px solid',
                  borderColor: selectedZoneId === zone.id ? '#17324D' : '#E1E6EB',
                  background: selectedZoneId === zone.id ? 'rgba(23,50,77,0.08)' : '#fff',
                  color: selectedZoneId === zone.id ? '#17324D' : '#687586',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.15s',
                }}
              >
                Zone {zone.code} — {zone.name}
              </button>
            ))}
          </div>
        )}

        {/* Seat map */}
        {selectedFloorId && (
          <SeatMap
            floorId={selectedFloorId}
            selectedZoneId={selectedZoneId}
            filter={preferenceFilter}
            onSeatClick={handleSeatClick}
          />
        )}
      </div>

      {/* ── Side panel (seat details + booking) ── */}
      {panelOpen && selectedSeat && (
        <div style={{
          width: 320,
          minWidth: 300,
          background: '#fff',
          borderLeft: '1px solid #E1E6EB',
          padding: '24px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          position: 'sticky',
          top: 0,
          height: 'fit-content',
          maxHeight: '100vh',
          overflowY: 'auto',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.05)',
          animation: 'slideInRight 0.25s ease',
        }}>
          {/* Close */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#202B36', fontFamily: 'Manrope, Inter, sans-serif' }}>
              Seat {selectedSeat.seatNumber}
            </h2>
            <button
              onClick={() => { selectSeat(null); setPanelOpen(false); }}
              style={{
                width: 30, height: 30, borderRadius: 6, border: '1px solid #E1E6EB',
                background: '#fff', cursor: 'pointer', fontSize: 16, color: '#687586',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >×</button>
          </div>

          {/* Status badge */}
          <StatusPill status={selectedSeat.status} />

          {/* Zone */}
          {selectedZoneData && (
            <InfoRow label="Zone" value={`${selectedZoneData.code} — ${selectedZoneData.name}`} />
          )}
          <InfoRow label="Desk type" value={capitalize(selectedSeat.deskType)} />
          <InfoRow label="Last updated" value={fmtTime(selectedSeat.lastUpdatedAt)} />

          {/* Facilities */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#687586', marginBottom: 8, fontFamily: 'Inter, sans-serif' }}>Facilities</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {selectedSeat.facilities.power  && <FacilityTag icon="⚡" label="Power Outlet" />}
              {selectedSeat.facilities.window && <FacilityTag icon="🪟" label="Window" />}
              {selectedSeat.facilities.quiet  && <FacilityTag icon="🤫" label="Quiet Zone" />}
              {selectedSeat.facilities.groupTable && <FacilityTag icon="👥" label="Group Table" />}
              {!Object.values(selectedSeat.facilities).some(Boolean) && (
                <span style={{ fontSize: 12, color: '#858D98', fontFamily: 'Inter, sans-serif' }}>No special facilities</span>
              )}
            </div>
          </div>

          {/* Booking form — only if available */}
          {selectedSeat.status === 'available' ? (
            <>
              <div style={{ borderTop: '1px solid #E1E6EB', paddingTop: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#202B36', marginBottom: 10, fontFamily: 'Inter, sans-serif' }}>
                  Book this seat
                </div>

                {/* Duration picker */}
                <label style={{ fontSize: 12, color: '#687586', fontFamily: 'Inter, sans-serif', display: 'block', marginBottom: 6 }}>
                  Session duration
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {DURATIONS.map(d => (
                    <button
                      key={d.value}
                      onClick={() => setDuration(d.value)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 6,
                        border: '1.5px solid',
                        borderColor: duration === d.value ? '#17324D' : '#E1E6EB',
                        background: duration === d.value ? 'rgba(23,50,77,0.08)' : '#fff',
                        color: duration === d.value ? '#17324D' : '#687586',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                {/* Time preview */}
                <div style={{
                  background: '#F7F8FA',
                  border: '1px solid #E1E6EB',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 12,
                  color: '#687586',
                  fontFamily: 'Inter, sans-serif',
                  marginBottom: 12,
                }}>
                  Estimated end: <strong style={{ color: '#202B36' }}>{fmtTime(endTime.toISOString())}</strong>
                  {' · '}Booking for: <strong style={{ color: '#202B36' }}>{currentStudentName}</strong>
                </div>

                {/* Error */}
                {bookingError && (
                  <div style={{
                    background: '#FEE2E2', border: '1px solid #B95B5B', borderRadius: 7,
                    padding: '8px 12px', fontSize: 12, color: '#7C2D12', marginBottom: 10,
                    fontFamily: 'Inter, sans-serif',
                  }}>{bookingError}</div>
                )}

                {/* Book button */}
                <button
                  onClick={handleBook}
                  style={{
                    width: '100%',
                    padding: '12px 0',
                    background: '#17324D',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                    letterSpacing: '0.3px',
                  }}
                >
                  Book Seat {selectedSeat.seatNumber}
                </button>

                {/* Prototype notice */}
                <p style={{ fontSize: 11, color: '#858D98', textAlign: 'center', marginTop: 8, fontFamily: 'Inter, sans-serif', lineHeight: 1.5 }}>
                  Prototype Booking — Demonstration Only.<br />
                  Actual seat allocation is subject to library approval.
                </p>
              </div>
            </>
          ) : (
            <div style={{
              background: '#F7F8FA',
              border: '1px solid #E1E6EB',
              borderRadius: 8,
              padding: '12px 14px',
              fontSize: 13,
              color: '#687586',
              fontFamily: 'Inter, sans-serif',
              textAlign: 'center',
            }}>
              This seat is <strong style={{ textTransform: 'capitalize' }}>{selectedSeat.status}</strong> and cannot be booked at this time.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Helper components ──────────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    available:   { bg: '#D1FAE5', color: '#1D5C46', label: '● Available' },
    occupied:    { bg: '#FEE2E2', color: '#7C2D12', label: '● Occupied' },
    reserved:    { bg: '#FEF3C7', color: '#78350F', label: '● Reserved' },
    unavailable: { bg: '#F3F4F6', color: '#4B5563', label: '● Unavailable' },
  };
  const s = map[status] ?? map.unavailable;
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '5px 12px',
      borderRadius: 20,
      background: s.bg,
      color: s.color,
      fontSize: 12,
      fontWeight: 700,
      fontFamily: 'Inter, sans-serif',
      textTransform: 'capitalize',
    }}>
      {s.label}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>
      <span style={{ color: '#687586' }}>{label}</span>
      <span style={{ color: '#202B36', fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}

function FacilityTag({ icon, label }: { icon: string; label: string }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      padding: '4px 10px',
      borderRadius: 6,
      background: '#F7F8FA',
      border: '1px solid #E1E6EB',
      fontSize: 12,
      color: '#202B36',
      fontFamily: 'Inter, sans-serif',
      fontWeight: 500,
    }}>
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
