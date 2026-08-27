import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'

// Layouts
import MainLayout from './layouts/MainLayout'
import DashboardLayout from './layouts/DashboardLayout'

// Pages - Auth
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Pages - Customer
import Home from './pages/auth/Home'
import Discover from './pages/auth/Discover'
import SalonDetails from './pages/customer/SalonDetails'
import BookingFlow from './pages/customer/BookingFlow'
import MyBookings from './pages/customer/MyBookings'
import Profile from './pages/customer/Profile'

// Pages - Salon Dashboard
import SalonDashboard from './components/dashboard/SalonDashboard'
import ManageServices from './components/dashboard/ManageServices'
import ManageStaff from './components/dashboard/ManageStaff'
import SalonAppointments from './components/dashboard/SalonAppointments'

// Pages - Admin Dashboard
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminSalons from './pages/admin/AdminSalons'
import AdminAppointments from './pages/admin/AdminAppointments'

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Public Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/salon/:slug" element={<SalonDetails />} />
        </Route>

        {/* Customer Protected Routes */}
        <Route element={<ProtectedRoute requiredRoles={['CUSTOMER']} />}>
          <Route element={<MainLayout />}>
            <Route path="/booking/:salonSlug" element={<BookingFlow />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* Salon Owner/Manager Routes */}
        <Route element={<ProtectedRoute requiredRoles={['SALON_OWNER', 'SALON_MANAGER']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<SalonDashboard />} />
            <Route path="/dashboard/services" element={<ManageServices />} />
            <Route path="/dashboard/staff" element={<ManageStaff />} />
            <Route path="/dashboard/appointments" element={<SalonAppointments />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute requiredRoles={['ADMIN']} />}>
                  <Route element={<DashboardLayout />}>

            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/salons" element={<AdminSalons />} />
            <Route path="/admin/appointments" element={<AdminAppointments />} />
            </Route>
          </Route>
        </Routes>
    </AuthProvider>
  )
}

export default App