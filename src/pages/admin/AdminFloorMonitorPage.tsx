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
  { value: 'occupied', label: 'Occupied', color: '#C87972' },
  { value: 'reserved', label: 'Reserved', color: '#C5A46D' },
  { value: 'unavailable', label: 'Unavailable (Maintenance)', color: '#777B75' },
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
          <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Real-Time Library Monitoring
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
            Library Digital Twin — Floor Monitor
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setAddingSeat((v) => !v)}
          className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#193B32] hover:bg-[#D2B47E]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Seat</span>
        </button>
      </div>

      {addingSeat && (
        <form onSubmit={handleAddSeat} className="ql-admin-panel flex flex-wrap items-end gap-3 p-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#DCE7DC]">
              New Seat Label (in {getZone(activeZoneId)?.name})
            </label>
            <input
              type="text"
              value={newSeatNumber}
              onChange={(e) => setNewSeatNumber(e.target.value)}
              placeholder="e.g. D09"
              className="rounded-xl border border-white/15 bg-[#101D19] px-3 py-2 text-xs text-white focus:border-[#C5A46D] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="tactile-btn rounded-xl bg-[#39A879] px-4 py-2 text-xs font-semibold text-white"
          >
            Create Seat
          </button>
          <button
            type="button"
            onClick={() => setAddingSeat(false)}
            className="rounded-xl border border-white/15 px-3 py-2 text-xs text-[#DCE7DC]/75"
          >
            Cancel
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="ql-admin-panel p-3 text-center">
          <p className="text-[11px] font-medium text-[#DCE7DC]/70">Total</p>
          <p className="font-editorial text-2xl font-semibold text-[#F7F5EF] tabular-nums">
            {totalCount}
          </p>
        </div>
        <div className="ql-admin-panel p-3 text-center">
          <p className="text-[11px] font-medium text-[#DCE7DC]">Available</p>
          <p className="font-editorial text-2xl font-semibold text-[#39A879] tabular-nums">
            {availableCount}
          </p>
        </div>
        <div className="ql-admin-panel p-3 text-center">
          <p className="text-[11px] font-medium text-[#F0B4AE]">Occupied</p>
          <p className="font-editorial text-2xl font-semibold text-[#C87972] tabular-nums">
            {occupiedCount}
          </p>
        </div>
        <div className="ql-admin-panel p-3 text-center">
          <p className="text-[11px] font-medium text-[#C5A46D]">Reserved</p>
          <p className="font-editorial text-2xl font-semibold text-[#C5A46D] tabular-nums">
            {reservedCount}
          </p>
        </div>
        <div className="ql-admin-panel col-span-2 p-3 text-center sm:col-span-1">
          <p className="text-[11px] font-medium text-[#DCE7DC]/70">Unavailable</p>
          <p className="font-editorial text-2xl font-semibold text-[#DCE7DC]/75 tabular-nums">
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
            surfaceVariant="dark"
          />
        </div>

        <aside className="ql-admin-panel space-y-4 p-5 lg:col-span-4">
          {selectedSeat ? (
            <>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                    Selected Seat Management
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#F7F5EF]">
                    Seat {selectedSeat.seatNumber}
                  </h2>
                  <p className="text-[11px] text-[#DCE7DC]/75">
                    {getZone(selectedSeat.zoneId)?.name}
                  </p>
                </div>
                <span className="rounded-full border border-[#C5A46D]/40 bg-[#101D19] px-3 py-1 text-xs font-semibold capitalize text-[#C5A46D]">
                  {selectedSeat.status}
                </span>
              </div>

              {activeSessionOnSeat && (
                <div className="rounded-xl border border-[#C5A46D]/35 bg-[#C5A46D]/12 p-3 text-xs">
                  <p className="font-semibold text-[#C5A46D]">
                    {activeSessionOnSeat.status === 'active'
                      ? 'Active Student Session'
                      : 'Upcoming Reservation'}
                  </p>
                  <p className="mt-0.5 text-[#F7F5EF]">
                    {activeSessionOnSeat.studentName} · {activeSessionOnSeat.bookingRef}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#DCE7DC]">
                  Set Seat Status
                </label>
                <div className="space-y-1.5">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraftStatus(opt.value)}
                      className={`tactile-btn flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        draftStatus === opt.value
                          ? 'border-[#C5A46D] bg-[#C5A46D]/18 text-[#F7F5EF]'
                          : 'border-white/10 bg-[#101D19] text-[#DCE7DC]/75 hover:text-white'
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
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#DCE7DC]">
                  <Wrench className="h-3.5 w-3.5 text-[#C5A46D]" />
                  <span>Maintenance Note</span>
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional maintenance or audit note..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#101D19] p-2.5 text-xs text-white focus:border-[#C5A46D] focus:outline-none"
                />
              </div>

              {savedToast && (
                <div className="flex items-center gap-2 rounded-xl border border-[#39A879]/40 bg-[#39A879]/15 px-3 py-2 text-xs font-semibold text-[#DCE7DC]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#39A879]" />
                  <span>{savedToast}</span>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleApplyStatus}
                  className="tactile-btn w-full rounded-xl bg-[#C5A46D] py-2.5 text-xs font-semibold text-[#193B32] hover:bg-[#D2B47E]"
                >
                  Apply Update (Syncs to Student Portal)
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleRestoreSeat}
                    className="tactile-btn inline-flex items-center justify-center gap-1 rounded-xl border border-[#39A879]/40 bg-[#39A879]/12 py-2 text-xs font-semibold text-[#DCE7DC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#39A879]" />
                    <span>Restore</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      deleteSeat(selectedSeat.id);
                      selectSeat(null);
                    }}
                    className="tactile-btn inline-flex items-center justify-center gap-1 rounded-xl border border-[#C87972]/40 bg-[#C87972]/12 py-2 text-xs font-semibold text-[#F0B4AE]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-10 text-center text-xs text-[#DCE7DC]/70">
              <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-[#C5A46D]" />
              Select any seat inside the Digital Twin to manage its status.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
