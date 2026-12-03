import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
  Wrench,
} from 'lucide-react';
import { IsometricLibraryWorld } from '../../components/cozy/IsometricLibraryWorld';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Seat, SeatStatus } from '../../types/seatFinder';

const STATUS_OPTIONS: { value: SeatStatus; label: string; color: string }[] = [
  { value: 'available', label: 'Available', color: '#56B985' },
  { value: 'occupied', label: 'Occupied', color: '#E87979' },
  { value: 'reserved', label: 'Reserved', color: '#F0B95C' },
  { value: 'unavailable', label: 'Unavailable (Maintenance)', color: '#A3AAB4' },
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

  // Add seat mini-form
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
    setSavedToast(`Updated ${selectedSeat.seatNumber} to ${draftStatus}`);
    setTimeout(() => setSavedToast(null), 2500);
  };

  const handleRestoreSeat = () => {
    if (!selectedSeat) return;
    updateSeatStatus(selectedSeat.id, 'available', '');
    setDraftStatus('available');
    setNote('');
    setSavedToast(`Restored ${selectedSeat.seatNumber} to Available`);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">
            Live Floor Monitor
          </h1>
          <p className="text-xs text-[#5C6F82]">
            Click any seat in the 3D library world to update status, log maintenance, or manage seats.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddingSeat((v) => !v)}
          className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#356B91] px-4 py-2 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Seat to Zone</span>
        </button>
      </div>

      {/* Add Seat Drawer */}
      {addingSeat && (
        <form
          onSubmit={handleAddSeat}
          className="cozy-card flex flex-wrap items-end gap-3 bg-[#F7FBFF] p-4"
        >
          <div>
            <label className="mb-1 block font-heading text-xs font-extrabold text-[#283746]">
              New Seat Label (in {getZone(activeZoneId)?.name})
            </label>
            <input
              type="text"
              value={newSeatNumber}
              onChange={(e) => setNewSeatNumber(e.target.value)}
              placeholder="e.g. D09"
              className="rounded-xl border border-[#DCE7F2] bg-white px-3 py-2 text-xs font-bold text-[#283746] focus:border-[#356B91] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="tactile-btn rounded-xl bg-[#56B985] px-4 py-2 font-heading text-xs font-extrabold text-white"
          >
            Create Seat
          </button>
          <button
            type="button"
            onClick={() => setAddingSeat(false)}
            className="rounded-xl border border-[#DCE7F2] bg-white px-3 py-2 font-heading text-xs font-bold text-[#5C6F82]"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Live Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="cozy-card p-3 text-center">
          <p className="text-[11px] font-bold text-[#687A8D] uppercase">Total</p>
          <p className="font-heading text-xl font-black text-[#283746] tabular-nums">{totalCount}</p>
        </div>
        <div className="rounded-2xl border-2 border-[#A9DDBD] bg-[#F2FBF6] p-3 text-center">
          <p className="text-[11px] font-bold text-[#3D6A52] uppercase">Available</p>
          <p className="font-heading text-xl font-black text-[#56B985] tabular-nums">
            {availableCount}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-[#F8D6D6] bg-[#FFF5F5] p-3 text-center">
          <p className="text-[11px] font-bold text-[#7A4A4A] uppercase">Occupied</p>
          <p className="font-heading text-xl font-black text-[#E87979] tabular-nums">
            {occupiedCount}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-[#FAE4BE] bg-[#FFF9ED] p-3 text-center">
          <p className="text-[11px] font-bold text-[#7A6338] uppercase">Reserved</p>
          <p className="font-heading text-xl font-black text-[#F0B95C] tabular-nums">
            {reservedCount}
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border-2 border-[#E2E8F0] bg-white p-3 text-center sm:col-span-1">
          <p className="text-[11px] font-bold text-[#64748B] uppercase">Maintenance</p>
          <p className="font-heading text-xl font-black text-[#64748B] tabular-nums">
            {unavailableCount}
          </p>
        </div>
      </div>

      {/* Main Split: 3D Floor Map + Staff Seat Control Panel */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <IsometricLibraryWorld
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

        {/* Staff Control Panel */}
        <aside className="cozy-card space-y-4 p-5 lg:col-span-4">
          {selectedSeat ? (
            <>
              <div className="flex items-center justify-between border-b border-[#EEF4F9] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF5E6] text-[#356B91]">
                    <Armchair className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg font-black text-[#283746]">
                      Seat {selectedSeat.seatNumber}
                    </h2>
                    <p className="text-[11px] text-[#5C6F82]">
                      {getZone(selectedSeat.zoneId)?.name}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F4F9FD] px-2.5 py-1 font-heading text-xs font-extrabold capitalize text-[#356B91]">
                  {selectedSeat.status}
                </span>
              </div>

              {activeSessionOnSeat && (
                <div className="rounded-2xl border border-[#A9D8F2] bg-[#F2F9FE] p-3 text-xs">
                  <p className="font-heading font-extrabold text-[#356B91]">
                    {activeSessionOnSeat.status === 'active'
                      ? 'Active Student Session'
                      : 'Upcoming Reservation'}
                  </p>
                  <p className="mt-0.5 text-[#283746]">
                    {activeSessionOnSeat.studentName} · {activeSessionOnSeat.bookingRef}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                  Set Seat Status
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraftStatus(opt.value)}
                      className={`tactile-btn flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left font-heading text-xs font-bold transition-all ${
                        draftStatus === opt.value
                          ? 'border-[#356B91] bg-[#EDF6FC] text-[#283746]'
                          : 'border-[#EEF4F9] bg-white text-[#5C6F82]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: opt.color }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-heading text-xs font-extrabold text-[#283746]">
                  <Wrench className="h-3.5 w-3.5 text-[#F0B95C]" />
                  <span>Maintenance / Staff Note</span>
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Power outlet under repair"
                  className="w-full resize-none rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] p-2.5 text-xs text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                />
              </div>

              {savedToast && (
                <div className="flex items-center gap-2 rounded-xl border border-[#A9DDBD] bg-[#F2FBF6] px-3 py-2 text-xs font-bold text-[#216643]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{savedToast}</span>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleApplyStatus}
                  className="tactile-btn w-full rounded-2xl bg-[#356B91] py-2.5 font-heading text-xs font-black text-white shadow-sm hover:bg-[#2A5778]"
                >
                  Apply Seat Update
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleRestoreSeat}
                    className="tactile-btn inline-flex items-center justify-center gap-1 rounded-xl border border-[#A9DDBD] bg-[#F2FBF6] py-2 font-heading text-xs font-extrabold text-[#216643]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore Seat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      deleteSeat(selectedSeat.id);
                      selectSeat(null);
                    }}
                    className="tactile-btn inline-flex items-center justify-center gap-1 rounded-xl border border-[#F5D6D6] bg-[#FFF5F5] py-2 font-heading text-xs font-extrabold text-[#C25555]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove Seat</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-10 text-center text-xs text-[#5C6F82]">
              <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-[#F0B95C]" />
              Select a seat on the map to inspect or update its status.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
