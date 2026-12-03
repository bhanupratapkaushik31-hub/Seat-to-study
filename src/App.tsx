import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { StudySpaceProvider } from './context/StudySpaceContext';
import { SeatFinderProvider } from './context/SeatFinderContext';
import { ToastContainer } from './components/ToastContainer';
import { StudentHomePage } from './pages/student/StudentHomePage';
import { ExploreLibraryPage } from './pages/student/ExploreLibraryPage';
import { FocusModePage } from './pages/student/FocusModePage';
import { StudyStatsPage } from './pages/student/StudyStatsPage';
import { AchievementsPage } from './pages/student/AchievementsPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentFeedbackDarkPage } from './pages/student/StudentFeedbackDarkPage';
import SeatFinderPage from './pages/student/SeatFinderPage';
import MyBookingsPage from './pages/student/MyBookingsPage';
import BookingConfirmationPage from './pages/student/BookingConfirmationPage';
import { PortalGatewayPage } from './pages/PortalGatewayPage';
import { StudentLayout } from './layouts/StudentLayout';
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
    <MotionConfig reducedMotion="user">
      <StudySpaceProvider>
        <SeatFinderProvider>
          <BrowserRouter>
            <Routes>
              {/* Primary Quiet Luxury Student Portal */}
              <Route path="/" element={<StudentHomePage />} />
              <Route path="/student" element={<StudentHomePage />} />
              <Route path="/student/explore" element={<ExploreLibraryPage />} />
              <Route path="/student/seat-finder" element={<SeatFinderPage />} />
              <Route path="/student/my-bookings" element={<MyBookingsPage />} />
              <Route path="/student/stats" element={<StudyStatsPage />} />
              <Route path="/student/achievements" element={<AchievementsPage />} />
              <Route path="/student/focus" element={<FocusModePage />} />
              <Route path="/student/profile" element={<StudentProfilePage />} />
              <Route path="/student/feedback" element={<StudentFeedbackDarkPage />} />
              <Route
                path="/student/booking-confirm/:bookingId"
                element={<BookingConfirmationPage />}
              />

              {/* Supplementary Student Discovery & Directory Routes (Wrapped in CozyStudentShell) */}
              <Route path="/student/gateway" element={<PortalGatewayPage />} />
              <Route path="/student" element={<StudentLayout />}>
                <Route path="directory" element={<LibraryDirectoryPage />} />
                <Route path="spaces" element={<AllSpacesPage />} />
                <Route path="spaces/:id" element={<StudySpaceDetailsPage />} />
                <Route path="quiet" element={<QuietStudyPage />} />
                <Route path="collaborative" element={<CollaborativeStudyPage />} />
                <Route path="find" element={<FindStudySpacePage />} />
                <Route path="how-availability-works" element={<HowAvailabilityWorksPage />} />
                <Route path="about" element={<AboutProjectPage />} />
              </Route>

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
    </MotionConfig>
  );
};

export default App;
