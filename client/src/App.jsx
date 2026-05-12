import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Today from './pages/Today';
import Dashboard from './pages/Dashboard';
import HabitDetail from './pages/HabitDetail';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes — no auth needed */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes — redirect to /login if not authenticated */}
          <Route element={<ProtectedRoute />}>
            {/* Navbar wraps all protected pages */}
            <Route element={<AppLayout />}>
              <Route path="/"              element={<Today />} />
              <Route path="/dashboard"     element={<Dashboard />} />
              <Route path="/habits/:id"    element={<HabitDetail />} />
              <Route path="/profile"       element={<Profile />} />
            </Route>
          </Route>

          {/* Catch-all → redirect home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

// AppLayout renders the persistent Navbar + the current page via <Outlet>
import { Outlet } from 'react-router-dom';

function AppLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </>
  );
}