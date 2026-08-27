import React, { createContext, useState, useContext, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import { toast } from 'react-toastify'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const response = await authAPI.getMe()
      const userData = response.data
      setUser(userData)
      setIsAuthenticated(true)
      
      // Store user in localStorage for quick access
      localStorage.setItem('user', JSON.stringify(userData))
    } catch (error) {
      console.error('Error loading user:', error)
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      setUser(null)
      setIsAuthenticated(false)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Check if user data exists in localStorage
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)
        setIsAuthenticated(true)
        setLoading(false)
        // Still verify with server in background
        loadUser()
      } catch {
        loadUser()
      }
    } else {
      loadUser()
    }
  }, [loadUser])

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password })
      const { access, refresh, user } = response.data
      localStorage.setItem('access_token', access)
      localStorage.setItem('refresh_token', refresh)
      localStorage.setItem('user', JSON.stringify(user))
      setUser(user)
      setIsAuthenticated(true)
      toast.success(`Welcome back, ${user.first_name || 'User'}! ✨`)
      return { success: true, user }
    } catch (error) {
      const message = error.response?.data?.detail || 'Login failed. Please try again.'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const register = async (data) => {
    try {
      const response = await authAPI.register(data)
      const { access, refresh, user } = response.data
      localStorage.setItem('access_token', access)
      localStorage.setItem('refresh_token', refresh)
      localStorage.setItem('user', JSON.stringify(user))
      setUser(user)
      setIsAuthenticated(true)
      toast.success('Account created successfully! 🎉')
      return { success: true, user }
    } catch (error) {
      const message = error.response?.data?.detail || 'Registration failed. Please try again.'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      // Ignore logout errors
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      setUser(null)
      setIsAuthenticated(false)
      toast.info('Logged out successfully')
    }
  }

  const updateProfile = async (data) => {
    try {
      const response = await authAPI.updateProfile(data)
      const updatedUser = response.data
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))
      toast.success('Profile updated successfully ✨')
      return { success: true }
    } catch (error) {
      toast.error('Failed to update profile')
      return { success: false }
    }
  }

  const changePassword = async (data) => {
    try {
      await authAPI.changePassword(data)
      toast.success('Password changed successfully 🔒')
      return { success: true }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to change password')
      return { success: false }
    }
  }

  // Role-based helper methods
  const isAdmin = user?.role === 'ADMIN'
  const isSalonOwner = user?.role === 'SALON_OWNER'
  const isSalonManager = user?.role === 'SALON_MANAGER'
  const isStaff = user?.role === 'STAFF'
  const isCustomer = user?.role === 'CUSTOMER'
  
  // Combined role checks
  const isSalonStaff = isSalonOwner || isSalonManager || isStaff
  const canManageSalon = isSalonOwner || isSalonManager || isAdmin

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    loadUser,
    // Role checkers
    isAdmin,
    isSalonOwner,
    isSalonManager,
    isStaff,
    isCustomer,
    isSalonStaff,
    canManageSalon,
    // For backward compatibility
    role: user?.role,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}