import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StudySpaceProvider } from './context/StudySpaceContext';
import { SeatFinderProvider } from './context/SeatFinderContext';
import { ToastContainer } from './components/ToastContainer';
import { SmartSeatFinderDashboard } from './pages/dashboard/SmartSeatFinderDashboard';
import { StudyStatsPage } from './pages/student/StudyStatsPage';
import { AchievementsPage } from './pages/student/AchievementsPage';
import { StudentFeedbackDarkPage } from './pages/student/StudentFeedbackDarkPage';
import MyBookingsPage from './pages/student/MyBookingsPage';
import BookingConfirmationPage from './pages/student/BookingConfirmationPage';
import { PortalGatewayPage } from './pages/PortalGatewayPage';
import { AdminLayout } from './layouts/AdminLayout';
import {
  AllSpacesPage,
  CollaborativeStudyPage,
  FindStudySpacePage,
  QuietStudyPage,
} from './pages/student/DirectoryPages';
import { StudySpaceDetailsPage } from './pages/student/StudySpaceDetailsPage';
import { LibraryDirectoryPage } from './pages/student/LibraryDirectoryPage';
import { HowAvailabilityWorksPage } from './pages/student/HowAvailabilityWorksPage';
import { AboutProjectPage } from './pages/student/AboutProjectPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageAreasPage } from './pages/admin/ManageAreasPage';
import { AreaFormPage } from './pages/admin/AreaFormPage';
import { AvailabilityManagementPage } from './pages/admin/AvailabilityManagementPage';
import { FeedbackManagementPage } from './pages/admin/FeedbackManagementPage';
import { ActivityLogPage } from './pages/admin/ActivityLogPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import AdminFloorMonitorPage from './pages/admin/AdminFloorMonitorPage';
import BookingManagementPage from './pages/admin/BookingManagementPage';

export const App: React.FC = () => {
  return (
    <StudySpaceProvider>
      <SeatFinderProvider>
        <BrowserRouter>
          <Routes>
            {/* Primary Visual Truth Dashboard as Default Route */}
            <Route path="/" element={<SmartSeatFinderDashboard />} />
            <Route path="/student" element={<SmartSeatFinderDashboard />} />
            <Route path="/student/seat-finder" element={<SmartSeatFinderDashboard />} />

            {/* Standalone Dark Theme Student Modules */}
            <Route path="/student/my-bookings" element={<MyBookingsPage />} />
            <Route path="/student/stats" element={<StudyStatsPage />} />
            <Route path="/student/achievements" element={<AchievementsPage />} />
            <Route path="/student/feedback" element={<StudentFeedbackDarkPage />} />
            <Route path="/student/booking-confirm/:bookingId" element={<BookingConfirmationPage />} />

            {/* Supplementary Library Directory & Information */}
            <Route path="/student/gateway" element={<PortalGatewayPage />} />
            <Route path="/student/directory" element={<LibraryDirectoryPage />} />
            <Route path="/student/spaces" element={<AllSpacesPage />} />
            <Route path="/student/spaces/:id" element={<StudySpaceDetailsPage />} />
            <Route path="/student/quiet" element={<QuietStudyPage />} />
            <Route path="/student/collaborative" element={<CollaborativeStudyPage />} />
            <Route path="/student/find" element={<FindStudySpacePage />} />
            <Route path="/student/how-availability-works" element={<HowAvailabilityWorksPage />} />
            <Route path="/student/about" element={<AboutProjectPage />} />

            {/* Admin Portal */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="floor-monitor" element={<AdminFloorMonitorPage />} />
              <Route path="bookings" element={<BookingManagementPage />} />
              <Route path="areas" element={<ManageAreasPage />} />
              <Route path="areas/new" element={<AreaFormPage key="new-area" />} />
              <Route path="areas/:id/edit" element={<AreaFormPage key="edit-area" />} />
              <Route path="availability" element={<AvailabilityManagementPage />} />
              <Route path="feedback" element={<FeedbackManagementPage />} />
              <Route path="activity" element={<ActivityLogPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </SeatFinderProvider>
    </StudySpaceProvider>
  );
};

export default App;
