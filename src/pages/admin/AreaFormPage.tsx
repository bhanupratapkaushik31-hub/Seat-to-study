import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useStudySpace, type AreaFormInput } from '../../context/StudySpaceContext';
import type { AvailabilityStatus, VerificationStatus, ZoneType } from '../../types/studySpace';

export const AreaFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { db, addArea, updateArea } = useStudySpace();

  const existing = isEditing ? db.areas.find((a) => a.id === id) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [floorSection, setFloorSection] = useState(
    existing?.floorSection || 'Illustrative Zone A · Level 1 (Sample)'
  );
  const [mapZoneCode, setMapZoneCode] = useState(existing?.mapZoneCode || 'Z-A3');
  const [zoneType, setZoneType] = useState<ZoneType>(existing?.zoneType || 'Quiet Zone');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
    existing?.verificationStatus || 'Awaiting Library Verification'
  );
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    existing?.availabilityStatus || 'Not Checked'
  );
  const [description, setDescription] = useState(existing?.description || '');
  const [locationGuidance, setLocationGuidance] = useState(existing?.locationGuidance || '');
  const [deskInfo, setDeskInfo] = useState(
    existing?.deskInfo || 'Standard study desks (verify on site)'
  );
  const [lightingInfo, setLightingInfo] = useState(
    existing?.lightingInfo || 'Overhead library lighting (verify on site)'
  );
  const [powerInfo, setPowerInfo] = useState(
    existing?.powerInfo || 'Power outlet availability unconfirmed (verify on site)'
  );
  const [groupCapacity, setGroupCapacity] = useState(existing?.groupCapacity || '');
  const [accessibilityVerified, setAccessibilityVerified] = useState(
    existing?.accessibilityVerified || false
  );
  const [accessibilityInfo, setAccessibilityInfo] = useState(existing?.accessibilityInfo || '');
  const [facilities, setFacilities] = useState(
    existing?.facilities || {
      desk: true,
      power: false,
      lighting: true,
      groupSeating: false,
      quietEnvironment: true,
    }
  );
  const [expectationsText, setExpectationsText] = useState(
    existing?.usageExpectations.join('\n') ||
      'Maintain zone-appropriate noise level.\nVerify local seat availability upon arrival.'
  );
  const [importantNotes, setImportantNotes] = useState(
    existing?.importantNotes ||
      'Illustrative entry subject to verification by LPU Library Administration.'
  );
  const [error, setError] = useState('');

  if (isEditing && !existing) {
    return (
      <div className="rounded-md border border-[#E1E6EB] bg-white p-8 text-center">
        <h1 className="font-heading text-lg font-semibold text-[#17324D]">Area Not Found</h1>
        <Link
          to="/admin/areas"
          className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white"
        >
          Back to Manage Areas
        </Link>
      </div>
    );
  }

  const handleZoneChange = (nextZone: ZoneType) => {
    setZoneType(nextZone);
    setFacilities((prev) => ({
      ...prev,
      quietEnvironment: nextZone === 'Quiet Zone',
      groupSeating: nextZone === 'Collaborative Zone' ? true : prev.groupSeating,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Study area name is required.');
      return;
    }
    if (!floorSection.trim()) {
      setError('Floor or illustrative section is required.');
      return;
    }
    if (!description.trim()) {
      setError('Area description is required.');
      return;
    }
    if (!locationGuidance.trim()) {
      setError('Location guidance is required.');
      return;
    }
    if (accessibilityVerified && !accessibilityInfo.trim()) {
      setError('Please enter verified accessibility route details or uncheck Verified Accessibility.');
      return;
    }

    setError('');
    const payload: AreaFormInput = {
      name,
      floorSection,
      mapZoneCode,
      zoneType,
      description,
      locationGuidance,
      deskInfo,
      lightingInfo,
      powerInfo,
      groupCapacity: groupCapacity.trim() || null,
      accessibilityVerified,
      accessibilityInfo: accessibilityVerified ? accessibilityInfo : null,
      facilities,
      usageExpectations: expectationsText.split('\n').map((s) => s.trim()).filter(Boolean),
      importantNotes,
      verificationStatus,
      availabilityStatus: isEditing ? undefined : availabilityStatus,
    };

    if (isEditing && id) {
      updateArea(id, payload);
    } else {
      addArea(payload);
    }
    navigate('/admin/areas');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between border-b border-[#E1E6EB] pb-4">
        <div>
          <Link
            to="/admin/areas"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#416784] hover:text-[#17324D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Manage Study Areas
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-semibold text-[#17324D]">
            {isEditing ? `Edit Study Area: ${existing?.name}` : 'Add New Study Area'}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-md border border-[#E1E6EB] bg-white p-6"
        noValidate
      >
        {error && (
          <div
            role="alert"
            className="rounded border border-[#B95B5B]/40 bg-[#B95B5B]/10 px-4 py-3 text-xs font-medium text-[#8F4040]"
          >
            {error}
          </div>
        )}

        {/* Basic Identity */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="area-name" className="mb-1 block text-xs font-semibold text-[#202B36]">
              Area Name <span className="text-[#B95B5B]">*</span>
            </label>
            <input
              id="area-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Periodicals Quiet Bay"
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="area-section" className="mb-1 block text-xs font-semibold text-[#202B36]">
              Floor / Section (Illustrative) <span className="text-[#B95B5B]">*</span>
            </label>
            <input
              id="area-section"
              type="text"
              value={floorSection}
              onChange={(e) => setFloorSection(e.target.value)}
              placeholder="e.g., Illustrative Zone A · Level 1"
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="area-zone" className="mb-1 block text-xs font-semibold text-[#202B36]">
              Zone Classification <span className="text-[#B95B5B]">*</span>
            </label>
            <select
              id="area-zone"
              value={zoneType}
              onChange={(e) => handleZoneChange(e.target.value as ZoneType)}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
            >
              <option value="Quiet Zone">Quiet Zone (Individual Study)</option>
              <option value="Collaborative Zone">Collaborative Zone (Group Discussion)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="area-code" className="mb-1 block text-xs font-semibold text-[#202B36]">
                Map Zone Code
              </label>
              <input
                id="area-code"
                type="text"
                value={mapZoneCode}
                onChange={(e) => setMapZoneCode(e.target.value)}
                placeholder="Z-A3"
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="area-verification"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Verification Status
              </label>
              <select
                id="area-verification"
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
              >
                <option value="Awaiting Library Verification">Awaiting Library Verification</option>
                <option value="Verified">Verified</option>
              </select>
            </div>
          </div>

          {!isEditing && (
            <div>
              <label
                htmlFor="initial-status"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Initial Availability Status
              </label>
              <select
                id="initial-status"
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
              >
                <option value="Not Checked">Not Checked (recommended until verified)</option>
                <option value="Available">Available</option>
                <option value="Moderate">Moderate</option>
                <option value="Busy">Busy</option>
              </select>
            </div>
          )}
        </div>

        {/* Descriptions */}
        <div className="space-y-4 border-t border-[#E1E6EB] pt-5">
          <div>
            <label htmlFor="area-desc" className="mb-1 block text-xs font-semibold text-[#202B36]">
              Study Space Description <span className="text-[#B95B5B]">*</span>
            </label>
            <textarea
              id="area-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize what tasks this space is suited for..."
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="area-loc" className="mb-1 block text-xs font-semibold text-[#202B36]">
              Location &amp; Wayfinding Guidance <span className="text-[#B95B5B]">*</span>
            </label>
            <textarea
              id="area-loc"
              rows={2}
              value={locationGuidance}
              onChange={(e) => setLocationGuidance(e.target.value)}
              placeholder="Describe how a student reaches this area from the entrance..."
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Facilities */}
        <div className="space-y-4 border-t border-[#E1E6EB] pt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#17324D]">
            Facilities &amp; Environment
          </h2>

          <div className="flex flex-wrap gap-4">
            {[
              { key: 'desk' as const, label: 'Desk' },
              { key: 'power' as const, label: 'Power Outlet' },
              { key: 'lighting' as const, label: 'Lighting' },
              { key: 'groupSeating' as const, label: 'Group Seating' },
              { key: 'quietEnvironment' as const, label: 'Quiet Environment' },
            ].map(({ key, label }) => (
              <label key={key} className="inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={facilities[key]}
                  onChange={(e) =>
                    setFacilities((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#E1E6EB] text-[#17324D]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="desk-info" className="mb-1 block text-xs font-semibold text-[#202B36]">
                Desk Details
              </label>
              <input
                id="desk-info"
                type="text"
                value={deskInfo}
                onChange={(e) => setDeskInfo(e.target.value)}
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lighting-info"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Lighting Details
              </label>
              <input
                id="lighting-info"
                type="text"
                value={lightingInfo}
                onChange={(e) => setLightingInfo(e.target.value)}
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="power-info"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Power Access Details
              </label>
              <input
                id="power-info"
                type="text"
                value={powerInfo}
                onChange={(e) => setPowerInfo(e.target.value)}
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="group-cap"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Group Capacity (if applicable)
              </label>
              <input
                id="group-cap"
                type="text"
                value={groupCapacity}
                onChange={(e) => setGroupCapacity(e.target.value)}
                placeholder="e.g., 4–6 students per table"
                className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#17324D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3.5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#202B36]">
              <input
                type="checkbox"
                checked={accessibilityVerified}
                onChange={(e) => setAccessibilityVerified(e.target.checked)}
                className="h-4 w-4 rounded border-[#E1E6EB] text-[#17324D]"
              />
              <span>Verified Accessibility Route (only check if confirmed with library facilities)</span>
            </label>
            {accessibilityVerified && (
              <input
                type="text"
                value={accessibilityInfo}
                onChange={(e) => setAccessibilityInfo(e.target.value)}
                placeholder="Describe verified lift / step-free route..."
                className="mt-2.5 w-full rounded border border-[#E1E6EB] bg-white px-3 py-2 text-xs focus:border-[#17324D] focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Expectations & Notes */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#E1E6EB] pt-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="usage-exp"
              className="mb-1 block text-xs font-semibold text-[#202B36]"
            >
              Usage Expectations (one per line)
            </label>
            <textarea
              id="usage-exp"
              rows={4}
              value={expectationsText}
              onChange={(e) => setExpectationsText(e.target.value)}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="important-notes"
              className="mb-1 block text-xs font-semibold text-[#202B36]"
            >
              Important Notes / Verification Caveat
            </label>
            <textarea
              id="important-notes"
              rows={4}
              value={importantNotes}
              onChange={(e) => setImportantNotes(e.target.value)}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E1E6EB] pt-4">
          <Link
            to="/admin/areas"
            className="rounded border border-[#E1E6EB] px-4 py-2 text-xs font-medium text-[#687586] hover:bg-[#F7F8FA]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded bg-[#17324D] px-5 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isEditing ? 'Save Changes' : 'Create Study Area'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
