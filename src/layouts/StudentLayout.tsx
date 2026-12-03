import React from 'react';
import { Outlet } from 'react-router-dom';
import { ArchitecturalStudentShell } from '../components/architectural/ArchitecturalStudentShell';

export const StudentLayout: React.FC = () => {
  return (
    <ArchitecturalStudentShell>
      <Outlet />
    </ArchitecturalStudentShell>
  );
};
