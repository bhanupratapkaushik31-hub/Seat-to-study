import { useState } from 'react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import SeatMap from '../../components/SeatMap/SeatMap';
import type { SeatStatus } from '../../types/seatFinder';

const STATUS_OPTIONS: SeatStatus[] = ['available', 'occupied', 'reserved', 'unavailable'];

export default function AdminFloorMonitorPage() {
  const {
    floors, zones, seats, bookings,
    selectedFloorId, selectedZoneId, selectedSeatId,
    selectFloor, selectZone, selectSeat,
    getSeat, getZone,
    updateSeatStatus,
    availableCount, occupiedCount, reservedCount, totalCount,
  } = useSeatFinder();

  const [newStatus, setNewStatus] = useState<SeatStatus>('available');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  const sortedFloors = [...floors].filter(f => f.isActive).sort((a, b) => a.order - b.order);
  const selectedSeat = selectedSeatId ? getSeat(selectedSeatId) : null;
  const selectedZoneData = selectedSeatId && selectedSeat ? getZone(selectedSeat.zoneId) : null;

  // Floor stats
  const floorZoneIds = selectedFloorId
    ? zones.filter(z => z.floorId === selectedFloorId).map(z => z.id)
    : [];
  const floorSeats = seats.filter(s => floorZoneIds.includes(s.zoneId));
  const floorAvail = floorSeats.filter(s => s.status === 'available').length;

  // Active bookings on this floor
  const activeBookings = bookings.filter(b =>
    (b.status === 'active' || b.status === 'upcoming') &&
    floorSeats.find(s => s.id === b.seatId)
  );

  const handleUpdateStatus = () => {
    if (!selectedSeatId) return;
    updateSeatStatus(selectedSeatId, newStatus, note || undefined);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setNote('');
  };

  return (
    <div style={{ display: 'flex', gap: 0, minHeight: '100%', background: '#F7F8FA' }}>
      {/* Main */}
      <div style={{ flex: 1, padding: 24, minWidth: 0, overflowX: 'hidden' }}>
        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#202B36', margin: 0, fontFamily: 'Manrope, Inter, sans-serif' }}>
            Floor Monitor
          </h1>
          <p style={{ fontSize: 14, color: '#687586', margin: '4px 0 0', fontFamily: 'Inter, sans-serif' }}>
            Live seat status overview. Click any seat to update its status.
          </p>
        </div>

        {/* Global stats */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { label: 'Total Seats', value: totalCount, color: '#17324D' },
            { label: 'Available', value: availableCount, color: '#3E8064' },
            { label: 'Occupied', value: occupiedCount, color: '#B95B5B' },
            { label: 'Reserved', value: reservedCount, color: '#C28B39' },
            { label: 'Active Bookings', value: activeBookings.length, color: '#416784' },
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
        </div>

        {/* Floor tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: '#fff', border: '1px solid #E1E6EB', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {sortedFloors.map(floor => (
            <button
              key={floor.id}
              onClick={() => { selectFloor(floor.id); selectZone(null); selectSeat(null); }}
              style={{
                padding: '8px 20px',
                borderRadius: 7,
                border: 'none',
                background: selectedFloorId === floor.id ? '#17324D' : 'transparent',
                color: selectedFloorId === floor.id ? '#fff' : '#687586',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {floor.name}
              {selectedFloorId === floor.id && (
                <span style={{ marginLeft: 8, fontSize: 11, opacity: 0.75 }}>
                  {floorAvail}/{floorSeats.length} avail
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Zone pills */}
        {selectedFloorId && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
            <button
              onClick={() => selectZone(null)}
              style={{
                padding: '5px 14px', borderRadius: 6, border: '1.5px solid',
                borderColor: !selectedZoneId ? '#17324D' : '#E1E6EB',
                background: !selectedZoneId ? 'rgba(23,50,77,0.08)' : '#fff',
                color: !selectedZoneId ? '#17324D' : '#687586',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}
            >All Zones</button>
            {zones.filter(z => z.floorId === selectedFloorId).map(zone => (
              <button
                key={zone.id}
                onClick={() => selectZone(selectedZoneId === zone.id ? null : zone.id)}
                style={{
                  padding: '5px 14px', borderRadius: 6, border: '1.5px solid',
                  borderColor: selectedZoneId === zone.id ? '#17324D' : '#E1E6EB',
                  background: selectedZoneId === zone.id ? 'rgba(23,50,77,0.08)' : '#fff',
                  color: selectedZoneId === zone.id ? '#17324D' : '#687586',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                }}
              >Zone {zone.code}</button>
            ))}
          </div>
        )}

        {/* Map */}
        {selectedFloorId && (
          <SeatMap
            floorId={selectedFloorId}
            selectedZoneId={selectedZoneId}
            onSeatClick={() => {}}
            adminMode
          />
        )}
      </div>

      {/* Admin side panel */}
      {selectedSeat && (
        <div style={{
          width: 300,
          background: '#fff',
          borderLeft: '1px solid #E1E6EB',
          padding: '24px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          position: 'sticky',
          top: 0,
          height: 'fit-content',
          maxHeight: '100vh',
          overflowY: 'auto',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.05)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#202B36', fontFamily: 'Manrope, Inter, sans-serif' }}>
              Admin: Seat {selectedSeat.seatNumber}
            </h2>
            <button
              onClick={() => selectSeat(null)}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #E1E6EB', background: '#fff', cursor: 'pointer', fontSize: 16, color: '#687586' }}
            >×</button>
          </div>

          <div style={{ fontSize: 12, color: '#687586', fontFamily: 'Inter, sans-serif' }}>
            Zone: {selectedZoneData ? `${selectedZoneData.code} — ${selectedZoneData.name}` : '—'}
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#687586', fontFamily: 'Inter, sans-serif', display: 'block', marginBottom: 6 }}>
              Update status
            </label>
            <select
              value={newStatus}
              onChange={e => setNewStatus(e.target.value as SeatStatus)}
              style={{
                width: '100%',
                padding: '9px 12px',
                border: '1.5px solid #E1E6EB',
                borderRadius: 7,
                fontSize: 13,
                color: '#202B36',
                fontFamily: 'Inter, sans-serif',
                background: '#fff',
                outline: 'none',
              }}
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#687586', fontFamily: 'Inter, sans-serif', display: 'block', marginBottom: 6 }}>
              Maintenance note (optional)
            </label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              placeholder="e.g. Chair broken, out of service"
              style={{
                width: '100%',
                padding: '8px 10px',
                border: '1.5px solid #E1E6EB',
                borderRadius: 7,
                fontSize: 13,
                fontFamily: 'Inter, sans-serif',
                resize: 'vertical',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {saved && (
            <div style={{ background: '#D1FAE5', border: '1px solid #3E8064', borderRadius: 7, padding: '8px 12px', fontSize: 13, color: '#065F46', fontFamily: 'Inter, sans-serif' }}>
              ✓ Status updated successfully.
            </div>
          )}

          <button
            onClick={handleUpdateStatus}
            style={{
              padding: '11px 0',
              background: '#17324D',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Apply Status Update
          </button>

          {/* Current note */}
          {selectedSeat.maintenanceNote && (
            <div style={{ background: '#FEF9EC', border: '1px solid #C28B39', borderRadius: 7, padding: '8px 12px', fontSize: 12, color: '#78350F', fontFamily: 'Inter, sans-serif' }}>
              Note on file: {selectedSeat.maintenanceNote}
            </div>
          )}

          {/* Active booking on this seat */}
          {(() => {
            const bk = bookings.find(b => b.seatId === selectedSeat.id && (b.status === 'active' || b.status === 'upcoming'));
            if (!bk) return null;
            return (
              <div style={{ background: '#EFF6FF', border: '1px solid #3B82F6', borderRadius: 7, padding: '10px 12px', fontSize: 12, fontFamily: 'Inter, sans-serif' }}>
                <div style={{ fontWeight: 600, color: '#1D4ED8', marginBottom: 4 }}>{bk.status === 'active' ? 'Active Session' : 'Upcoming Booking'}</div>
                <div style={{ color: '#1D4ED8' }}>{bk.studentName}</div>
                <div style={{ color: '#687586' }}>{bk.bookingRef}</div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
