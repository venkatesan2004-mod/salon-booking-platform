import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ requiredRoles = [] }) => {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // If no specific roles required, just check authentication
  if (requiredRoles.length === 0) {
    return <Outlet />
  }

  // Check if user has any of the required roles
  const hasRequiredRole = requiredRoles.includes(user?.role)

  if (!hasRequiredRole) {
    // Redirect based on user role
    if (user?.role === 'ADMIN') {
      return <Navigate to="/admin" replace />
    } else if (user?.role === 'SALON_OWNER' || user?.role === 'SALON_MANAGER') {
      return <Navigate to="/dashboard" replace />
    } else {
      return <Navigate to="/" replace />
    }
  }

  return <Outlet />
}

export default ProtectedRoute