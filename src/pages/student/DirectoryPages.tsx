import React from 'react';
import { StudySpaceDirectoryView } from '../../components/StudySpaceDirectoryView';
import { useStudySpace } from '../../context/StudySpaceContext';

export const FindStudySpacePage: React.FC = () => {
  const { studyPreference } = useStudySpace();
  return (
    <StudySpaceDirectoryView
      key="find"
      title="Find a Study Space"
      subtitle="Select your study type, filter by required facilities such as power or lighting, and compare indicative availability before walking to an area."
      initialZoneFilter={studyPreference}
    />
  );
};

export const QuietStudyPage: React.FC = () => (
  <StudySpaceDirectoryView
    key="quiet"
    title="Quiet Individual Study Spaces"
    subtitle="Areas designated in this prototype for silent reading, exam revision, and focused solo work. You can switch preferences anytime."
    initialZoneFilter="Quiet Zone"
  />
);

export const CollaborativeStudyPage: React.FC = () => (
  <StudySpaceDirectoryView
    key="collaborative"
    title="Collaborative & Group Discussion Spaces"
    subtitle="Areas designated in this prototype where group discussion and shared table work are permitted. Check group capacity and usage guidelines."
    initialZoneFilter="Collaborative Zone"
  />
);

export const AllSpacesPage: React.FC = () => (
  <StudySpaceDirectoryView
    key="all"
    title="All Study Areas Directory"
    subtitle="Complete directory of illustrative study spaces across quiet and collaborative zones, with search, facility filters, and print-friendly fallback."
    initialZoneFilter="all"
  />
);
