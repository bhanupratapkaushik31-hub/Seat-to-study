import React from 'react';
import { Outlet } from 'react-router-dom';
import { CozyStudentShell } from '../components/cozy/CozyStudentShell';

export const StudentLayout: React.FC = () => {
  return (
    <CozyStudentShell>
      <Outlet />
    </CozyStudentShell>
  );
};
