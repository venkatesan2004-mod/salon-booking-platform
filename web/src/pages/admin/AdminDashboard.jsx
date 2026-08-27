import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { appointmentAPI, salonAPI, authAPI } from '../../services/api'
import { toast } from 'react-toastify'

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSalons: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    todayAppointments: 0,
    revenue: 0,
    totalReviews: 0,
    averageRating: 0
  })
  const [recentAppointments, setRecentAppointments] = useState([])
  const [recentSalons, setRecentSalons] = useState([])
  const [loading, setLoading] = useState(true)

  const styles = {
    container: {
      padding: '20px'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '12px'
    },
    title: {
      fontSize: 'clamp(1.5rem, 2.5vw, 2rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      fontFamily: "'Georgia', serif",
      margin: 0
    },
    headerButtons: {
      display: 'flex',
      gap: '8px'
    },
    btnPrimary: {
      padding: '8px 16px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      textDecoration: 'none',
      display: 'inline-block',
      transition: 'background 0.3s ease'
    },
    btnSecondary: {
      padding: '8px 16px',
      backgroundColor: '#6b7280',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      textDecoration: 'none',
      display: 'inline-block',
      transition: 'background 0.3s ease'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      padding: '24px',
      transition: 'all 0.3s ease'
    },
    statContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    statLabel: {
      color: '#888',
      fontSize: '14px',
      margin: 0
    },
    statValue: {
      fontSize: '24px',
      fontWeight: 700,
      color: '#1a1a2e',
      marginTop: '4px'
    },
    statIconWrapper: (color) => ({
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px',
      color: '#ffffff',
      flexShrink: 0
    }),
    bottomGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '24px'
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      padding: '24px'
    },
    cardTitle: {
      fontSize: '18px',
      fontWeight: 600,
      color: '#1a1a2e',
      marginBottom: '16px'
    },
    emptyText: {
      color: '#888',
      margin: 0
    },
    listItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px',
      backgroundColor: '#f9fafb',
      borderRadius: '8px',
      marginBottom: '8px'
    },
    listItemLeft: {
      flex: 1
    },
    listItemName: {
      fontWeight: 500,
      color: '#1a1a2e',
      margin: 0
    },
    listItemSub: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    listItemRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    badge: (status) => {
      const colors = {
        'PENDING': { bg: '#fef3c7', text: '#92400e' },
        'CONFIRMED': { bg: '#d1fae5', text: '#065f46' },
        'COMPLETED': { bg: '#dbeafe', text: '#1e40af' },
        'CANCELLED': { bg: '#fecaca', text: '#991b1b' },
        'NO_SHOW': { bg: '#fecaca', text: '#991b1b' },
        'ACTIVE': { bg: '#d1fae5', text: '#065f46' },
        'INACTIVE': { bg: '#fecaca', text: '#991b1b' }
      }
      const color = colors[status] || { bg: '#f3f4f6', text: '#4b5563' }
      return {
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: color.bg,
        color: color.text
      }
    },
    ratingContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      fontSize: '14px'
    },
    ratingStar: {
      color: '#d4af37'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh'
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #1a1a2e',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }
  }

  useEffect(() => {
    loadAdminData()
  }, [])

  const loadAdminData = async () => {
    try {
      setLoading(true)
      const [appointmentsRes, salonsRes, usersRes] = await Promise.all([
        appointmentAPI.getAppointments(),
        salonAPI.getSalons(),
        authAPI.getUsers()
      ])
      
      const appointments = appointmentsRes.data.results || appointmentsRes.data || []
      const salons = salonsRes.data.results || salonsRes.data || []
      const users = usersRes.data.results || usersRes.data || []
      
      const today = new Date().toISOString().split('T')[0]
      const todayAppts = appointments.filter(a => a.appointment_date === today)
      const pendingAppts = appointments.filter(a => a.status === 'PENDING')
      const completedAppts = appointments.filter(a => a.status === 'COMPLETED')
      
      const ratedSalons = salons.filter(s => s.rating > 0)
      const avgRating = ratedSalons.length > 0 
        ? ratedSalons.reduce((sum, s) => sum + parseFloat(s.rating), 0) / ratedSalons.length 
        : 0
      
      setStats({
        totalUsers: users.length,
        totalSalons: salons.length,
        totalAppointments: appointments.length,
        pendingAppointments: pendingAppts.length,
        todayAppointments: todayAppts.length,
        revenue: completedAppts.reduce((sum, a) => sum + (a.total_price || 0), 0),
        totalReviews: salons.reduce((sum, s) => sum + (s.total_reviews || 0), 0),
        averageRating: avgRating
      })
      
      setRecentAppointments(appointments.slice(0, 5))
      setRecentSalons(salons.slice(0, 5))
    } catch (error) {
      console.error('Error loading admin data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: '👤', color: '#3b82f6' },
    { label: 'Total Salons', value: stats.totalSalons, icon: '🏢', color: '#8b5cf6' },
    { label: 'Total Bookings', value: stats.totalAppointments, icon: '📅', color: '#22c55e' },
    { label: 'Pending', value: stats.pendingAppointments, icon: '⏳', color: '#eab308' },
    { label: "Today's Bookings", value: stats.todayAppointments, icon: '📆', color: '#6366f1' },
    { label: 'Revenue', value: `₹${stats.revenue.toFixed(0)}`, icon: '💰', color: '#10b981' },
    { label: 'Total Reviews', value: stats.totalReviews, icon: '⭐', color: '#f59e0b' },
    { label: 'Avg Rating', value: stats.averageRating.toFixed(1), icon: '📊', color: '#f43f5e' },
  ]

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Admin Dashboard</h2>
        <div style={styles.headerButtons}>
          <Link 
            to="/admin/salons" 
            style={styles.btnPrimary}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
          >
            Manage Salons
          </Link>
          <Link 
            to="/admin/users" 
            style={styles.btnSecondary}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
          >
            Manage Users
          </Link>
        </div>
      </div>

      <div style={styles.statsGrid}>
        {statCards.map((stat, index) => (
          <div 
            key={index} 
            style={styles.statCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <div style={styles.statContent}>
              <div>
                <p style={styles.statLabel}>{stat.label}</p>
                <p style={styles.statValue}>{stat.value}</p>
              </div>
              <div style={styles.statIconWrapper(stat.color)}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.bottomGrid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Recent Appointments</h3>
          {recentAppointments.length === 0 ? (
            <p style={styles.emptyText}>No appointments yet</p>
          ) : (
            <div>
              {recentAppointments.map((appt) => (
                <div key={appt.id} style={styles.listItem}>
                  <div style={styles.listItemLeft}>
                    <p style={styles.listItemName}>{appt.service_name}</p>
                    <p style={styles.listItemSub}>
                      {appt.customer_name || 'Customer'} • {appt.appointment_date}
                    </p>
                  </div>
                  <span style={styles.badge(appt.status)}>
                    {appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Recent Salons</h3>
          {recentSalons.length === 0 ? (
            <p style={styles.emptyText}>No salons registered yet</p>
          ) : (
            <div>
              {recentSalons.map((salon) => (
                <div key={salon.id} style={styles.listItem}>
                  <div style={styles.listItemLeft}>
                    <p style={styles.listItemName}>{salon.name}</p>
                    <p style={styles.listItemSub}>
                      {salon.city}, {salon.state}
                    </p>
                  </div>
                  <div style={styles.listItemRight}>
                    {salon.rating > 0 && (
                      <span style={styles.ratingContainer}>
                        <span style={styles.ratingStar}>⭐</span>
                        {salon.rating}
                      </span>
                    )}
                    <span style={styles.badge(salon.status)}>
                      {salon.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  )
}

export default AdminDashboard