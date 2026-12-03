import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
  Wrench,
} from 'lucide-react';
import { LibraryDigitalTwin3D } from '../../components/digitalTwin/LibraryDigitalTwin3D';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Seat, SeatStatus } from '../../types/seatFinder';

const STATUS_OPTIONS: { value: SeatStatus; label: string; color: string }[] = [
  { value: 'available', label: 'Available', color: '#39A879' },
  { value: 'occupied', label: 'Occupied', color: '#D86D6D' },
  { value: 'reserved', label: 'Reserved', color: '#C6A66B' },
  { value: 'unavailable', label: 'Unavailable (Maintenance)', color: '#6E777C' },
];

export default function AdminFloorMonitorPage() {
  const {
    floors,
    zones,
    seats,
    bookings,
    selectedFloorId,
    selectedZoneId,
    selectedSeatId,
    selectFloor,
    selectZone,
    selectSeat,
    getSeat,
    getZone,
    updateSeatStatus,
    addSeat,
    deleteSeat,
    availableCount,
    occupiedCount,
    reservedCount,
    unavailableCount,
    totalCount,
  } = useSeatFinder();

  const activeFloorId = selectedFloorId || floors[0]?.id || 'fl-g';
  const floorZones = useMemo(
    () => zones.filter((z) => z.floorId === activeFloorId),
    [zones, activeFloorId]
  );
  const activeZoneId =
    floorZones.find((z) => z.id === selectedZoneId)?.id || floorZones[0]?.id || 'z-ga';

  const selectedSeat: Seat | undefined = selectedSeatId
    ? getSeat(selectedSeatId)
    : seats.find((s) => s.zoneId === activeZoneId);

  const [draftStatus, setDraftStatus] = useState<SeatStatus>('available');
  const [note, setNote] = useState('');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [newSeatNumber, setNewSeatNumber] = useState('');
  const [addingSeat, setAddingSeat] = useState(false);

  const handleSeatPick = (seat: Seat) => {
    selectSeat(seat.id);
    setDraftStatus(seat.status);
    setNote(seat.maintenanceNote || '');
  };

  const handleApplyStatus = () => {
    if (!selectedSeat) return;
    updateSeatStatus(selectedSeat.id, draftStatus, note.trim() || undefined);
    setSavedToast(`Seat ${selectedSeat.seatNumber} set to ${draftStatus}`);
    setTimeout(() => setSavedToast(null), 2500);
  };

  const handleRestoreSeat = () => {
    if (!selectedSeat) return;
    updateSeatStatus(selectedSeat.id, 'available', '');
    setDraftStatus('available');
    setNote('');
    setSavedToast(`Seat ${selectedSeat.seatNumber} restored to Available`);
    setTimeout(() => setSavedToast(null), 2500);
  };

  const handleAddSeat = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSeatNumber.trim().toUpperCase();
    if (!clean) return;
    const zone = getZone(activeZoneId);
    const zoneSeats = seats.filter((s) => s.zoneId === activeZoneId);
    addSeat({
      zoneId: activeZoneId,
      seatNumber: clean,
      row: Math.floor(zoneSeats.length / 8),
      col: zoneSeats.length % 8,
      status: 'available',
      facilities: {
        power: zone?.allowsLaptops ?? true,
        window: false,
        quiet: zone?.isQuiet ?? true,
        groupTable: zone?.allowsGroups ?? false,
      },
      deskType: zone?.allowsGroups ? 'shared' : 'individual',
    });
    setNewSeatNumber('');
    setAddingSeat(false);
    setSavedToast(`Added seat ${clean}`);
    setTimeout(() => setSavedToast(null), 2500);
  };

  const activeSessionOnSeat = selectedSeat
    ? bookings.find(
        (b) => b.seatId === selectedSeat.id && (b.status === 'active' || b.status === 'upcoming')
      )
    : undefined;

  return (
    <div className="animate-page-enter space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="font-heading text-[10px] font-bold tracking-widest text-[#56C8D8] uppercase">
            3D Twin Seat Operations
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-white">
            Live Floor Monitor
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setAddingSeat((v) => !v)}
          className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-4 py-2 font-heading text-xs font-bold text-[#111416] hover:bg-[#D4B67D]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Seat</span>
        </button>
      </div>

      {addingSeat && (
        <form
          onSubmit={handleAddSeat}
          className="twin-panel flex flex-wrap items-end gap-3 p-4"
        >
          <div>
            <label className="mb-1 block font-heading text-xs font-semibold text-[#D7DDE0]">
              New Seat Label (in {getZone(activeZoneId)?.name})
            </label>
            <input
              type="text"
              value={newSeatNumber}
              onChange={(e) => setNewSeatNumber(e.target.value)}
              placeholder="e.g. D09"
              className="rounded-lg border border-white/15 bg-[#111416] px-3 py-2 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="tactile-btn rounded-lg bg-[#39A879] px-4 py-2 font-heading text-xs font-bold text-white"
          >
            Create Seat
          </button>
          <button
            type="button"
            onClick={() => setAddingSeat(false)}
            className="rounded-lg border border-white/15 px-3 py-2 font-heading text-xs text-[#A6B0B5]"
          >
            Cancel
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="twin-panel p-3 text-center">
          <p className="text-[11px] font-semibold text-[#9EA7AC]">Total</p>
          <p className="font-heading text-xl font-bold text-white tabular-nums">{totalCount}</p>
        </div>
        <div className="twin-panel p-3 text-center">
          <p className="text-[11px] font-semibold text-[#39A879]">Available</p>
          <p className="font-heading text-xl font-bold text-[#39A879] tabular-nums">
            {availableCount}
          </p>
        </div>
        <div className="twin-panel p-3 text-center">
          <p className="text-[11px] font-semibold text-[#D86D6D]">Occupied</p>
          <p className="font-heading text-xl font-bold text-[#D86D6D] tabular-nums">
            {occupiedCount}
          </p>
        </div>
        <div className="twin-panel p-3 text-center">
          <p className="text-[11px] font-semibold text-[#C6A66B]">Reserved</p>
          <p className="font-heading text-xl font-bold text-[#C6A66B] tabular-nums">
            {reservedCount}
          </p>
        </div>
        <div className="twin-panel col-span-2 p-3 text-center sm:col-span-1">
          <p className="text-[11px] font-semibold text-[#9EA7AC]">Unavailable</p>
          <p className="font-heading text-xl font-bold text-[#B5BDC1] tabular-nums">
            {unavailableCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <LibraryDigitalTwin3D
            floors={floors}
            zones={zones}
            seats={seats}
            selectedFloorId={activeFloorId}
            selectedZoneId={activeZoneId}
            selectedSeatId={selectedSeat?.id || null}
            onSelectFloor={selectFloor}
            onSelectZone={selectZone}
            onSelectSeat={handleSeatPick}
          />
        </div>

        <aside className="twin-panel space-y-4 p-5 lg:col-span-4">
          {selectedSeat ? (
            <>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#C6A66B] uppercase">
                    Selected Desk Control
                  </p>
                  <h2 className="font-heading text-xl font-bold text-white">
                    Seat {selectedSeat.seatNumber}
                  </h2>
                  <p className="text-[11px] text-[#9EA7AC]">
                    {getZone(selectedSeat.zoneId)?.name}
                  </p>
                </div>
                <span className="rounded bg-[#111416] px-2.5 py-1 font-heading text-xs font-bold capitalize text-[#56C8D8]">
                  {selectedSeat.status}
                </span>
              </div>

              {activeSessionOnSeat && (
                <div className="rounded-xl border border-[#56C8D8]/35 bg-[#56C8D8]/10 p-3 text-xs">
                  <p className="font-heading font-bold text-[#56C8D8]">
                    {activeSessionOnSeat.status === 'active'
                      ? 'Active Student Session'
                      : 'Upcoming Reservation'}
                  </p>
                  <p className="mt-0.5 text-white">
                    {activeSessionOnSeat.studentName} · {activeSessionOnSeat.bookingRef}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-heading text-xs font-semibold text-[#D7DDE0]">
                  Set Seat Status
                </label>
                <div className="space-y-1.5">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraftStatus(opt.value)}
                      className={`tactile-btn flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left font-heading text-xs font-semibold transition-colors ${
                        draftStatus === opt.value
                          ? 'border-[#56C8D8] bg-[#56C8D8]/15 text-white'
                          : 'border-white/10 bg-[#111416] text-[#A6B0B5] hover:text-white'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: opt.color }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-heading text-xs font-semibold text-[#D7DDE0]">
                  <Wrench className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Maintenance Note</span>
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional maintenance or audit note..."
                  className="w-full resize-none rounded-lg border border-white/12 bg-[#111416] p-2.5 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
                />
              </div>

              {savedToast && (
                <div className="flex items-center gap-2 rounded-lg border border-[#39A879]/40 bg-[#39A879]/15 px-3 py-2 text-xs font-semibold text-[#39A879]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{savedToast}</span>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleApplyStatus}
                  className="tactile-btn w-full rounded-lg bg-[#56C8D8] py-2.5 font-heading text-xs font-bold tracking-wider text-[#111416] uppercase hover:bg-[#72D4E1]"
                >
                  Apply Update
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleRestoreSeat}
                    className="tactile-btn inline-flex items-center justify-center gap-1 rounded-lg border border-[#39A879]/40 bg-[#39A879]/10 py-2 font-heading text-xs font-semibold text-[#39A879]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      deleteSeat(selectedSeat.id);
                      selectSeat(null);
                    }}
                    className="tactile-btn inline-flex items-center justify-center gap-1 rounded-lg border border-[#D86D6D]/40 bg-[#D86D6D]/10 py-2 font-heading text-xs font-semibold text-[#D86D6D]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-10 text-center text-xs text-[#9EA7AC]">
              <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-[#C6A66B]" />
              Select any seat inside the 3D Digital Twin to manage its status.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
