import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import RequireProfile from './components/RequireProfile';
import ProfilesPage from './pages/ProfilesPage';
import DashboardPage from './pages/DashboardPage';
import ReportsPage from './pages/ReportsPage';
import AdminPage from './pages/AdminPage';
import { useProfile } from './context/ProfileContext';

const App = () => {
  const { activeProfile } = useProfile();

  return (
    <>
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={
                activeProfile
                  ? activeProfile.role === 'admin'
                    ? '/admin'
                    : '/dashboard'
                  : '/profiles'
              }
              replace
            />
          }
        />
        <Route path="/profiles" element={<ProfilesPage />} />
        <Route
          path="/dashboard"
          element={
            <RequireProfile>
              <DashboardPage />
            </RequireProfile>
          }
        />
        <Route
          path="/reports"
          element={
            <RequireProfile>
              <ReportsPage />
            </RequireProfile>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireProfile requiredRole="admin">
              <AdminPage />
            </RequireProfile>
          }
        />
      </Routes>
    </>
  );
};

export default App;
