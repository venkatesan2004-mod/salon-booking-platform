import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { appointmentAPI, salonAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const SalonDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalAppointments: 0,
    pendingAppointments: 0,
    todayAppointments: 0,
    totalServices: 0,
    totalStaff: 0,
    revenue: 0
  })
  const [recentAppointments, setRecentAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const styles = {
    container: {
      padding: '0'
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
    viewAllButton: {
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
    recentCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      padding: '24px'
    },
    recentTitle: {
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
      gap: '12px'
    },
    badge: (status) => {
      const colors = {
        'PENDING': { bg: '#fef3c7', text: '#92400e' },
        'CONFIRMED': { bg: '#d1fae5', text: '#065f46' },
        'COMPLETED': { bg: '#dbeafe', text: '#1e40af' },
        'CANCELLED': { bg: '#fecaca', text: '#991b1b' },
        'NO_SHOW': { bg: '#fecaca', text: '#991b1b' }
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
    viewLink: {
      color: '#1a1a2e',
      textDecoration: 'none',
      fontSize: '14px',
      transition: 'color 0.2s ease'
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
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [appointmentsRes] = await Promise.all([
        appointmentAPI.getAppointments()
      ])
      
      const appointments = appointmentsRes.data.results || appointmentsRes.data || []
      
      const today = new Date().toISOString().split('T')[0]
      const todayAppts = appointments.filter(a => a.appointment_date === today)
      const pendingAppts = appointments.filter(a => a.status === 'PENDING')
      const completedAppts = appointments.filter(a => a.status === 'COMPLETED')
      
      setStats({
        totalAppointments: appointments.length,
        pendingAppointments: pendingAppts.length,
        todayAppointments: todayAppts.length,
        totalServices: 0,
        totalStaff: 0,
        revenue: completedAppts.reduce((sum, a) => sum + (a.total_price || 0), 0)
      })
      
      setRecentAppointments(appointments.slice(0, 5))
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Appointments', value: stats.totalAppointments, icon: '📅', color: '#3b82f6' },
    { label: 'Pending', value: stats.pendingAppointments, icon: '⏳', color: '#eab308' },
    { label: 'Today', value: stats.todayAppointments, icon: '📆', color: '#22c55e' },
    { label: 'Revenue', value: `₹${stats.revenue.toFixed(0)}`, icon: '💰', color: '#8b5cf6' },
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
        <h2 style={styles.title}>Overview</h2>
        <Link 
          to="/dashboard/appointments" 
          style={styles.viewAllButton}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
        >
          View All Appointments
        </Link>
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

      <div style={styles.recentCard}>
        <h3 style={styles.recentTitle}>Recent Appointments</h3>
        {recentAppointments.length === 0 ? (
          <p style={styles.emptyText}>No appointments yet</p>
        ) : (
          <div>
            {recentAppointments.map((appointment) => (
              <div key={appointment.id} style={styles.listItem}>
                <div style={styles.listItemLeft}>
                  <p style={styles.listItemName}>{appointment.service_name}</p>
                  <p style={styles.listItemSub}>
                    {appointment.customer_name || 'Customer'} • {appointment.appointment_date} at {appointment.start_time}
                  </p>
                </div>
                <div style={styles.listItemRight}>
                  <span style={styles.badge(appointment.status)}>
                    {appointment.status}
                  </span>
                  <Link 
                    to={`/dashboard/appointments`} 
                    style={styles.viewLink}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#2a2a4e'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#1a1a2e'}
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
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

export default SalonDashboard