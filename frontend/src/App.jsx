import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DeanDashboard from './pages/DeanDashboard';
import ChairpersonDashboard from './pages/ChairpersonDashboard';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import StudentDashboard from './pages/StudentDashboard';
import StudentLogin from './pages/StudentLogin';
import LandingPage from './pages/LandingPage';
import AuthLayout from './pages/AuthLayout';
import PlacementDashboard from './pages/PlacementDashboard';

export default function App() {
  return (
    <AuthProvider>
      <Routes>

        {/* ── PUBLIC: Landing page and student authentication ── */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/student-login" element={
          <PublicRoute studentPublic><AuthLayout mode="student"><StudentLogin key="login" /></AuthLayout></PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute studentPublic><AuthLayout mode="register"><StudentLogin key="register" initialScreen="register" /></AuthLayout></PublicRoute>
        } />

        {/* ── STAFF: Google login (internal) ── */}
        <Route path="/admin" element={
          <PublicRoute staffOnly><AuthLayout mode="staff"><Login /></AuthLayout></PublicRoute>
        } />

        {/* Legacy redirects */}
        <Route path="/login" element={<Navigate to="/admin" replace />} />
        {/* Student login is served directly above. */}

        {/* ── STAFF DASHBOARDS ── */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute requiredRole="super_admin"><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/dean/dashboard" element={
          <ProtectedRoute requiredRole="dean"><DeanDashboard /></ProtectedRoute>
        } />
        <Route path="/chairperson/dashboard" element={
          <ProtectedRoute requiredRole="chairperson"><ChairpersonDashboard /></ProtectedRoute>
        } />
        <Route path="/coordinator/dashboard" element={
          <ProtectedRoute requiredRole="coordinator"><CoordinatorDashboard /></ProtectedRoute>
        } />

        {/* ── STUDENT DASHBOARD ── */}
        <Route path="/student/dashboard" element={
          <ProtectedRoute requiredRole="student"><StudentDashboard /></ProtectedRoute>
        } />

        <Route path="/placement/dashboard" element={
          <ProtectedRoute requiredRole="placement_officer"><PlacementDashboard /></ProtectedRoute>
        } />

        {/* 404 → landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </AuthProvider>
  );
}
