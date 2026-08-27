import React from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const DashboardLayout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const styles = {
    layout: {
      display: 'flex',
      height: '100vh',
      backgroundColor: '#f9fafb'
    },
    sidebar: {
      width: '256px',
      backgroundColor: '#ffffff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0
    },
    sidebarHeader: {
      padding: '16px',
      borderBottom: '1px solid #e5e7eb'
    },
    logo: {
      fontSize: '1.25rem',
      fontWeight: 700,
      textDecoration: 'none',
      fontFamily: "'Georgia', serif",
      color: '#1a1a2e',
      display: 'block'
    },
    logoGold: {
      color: '#d4af37'
    },
    sidebarSubtitle: {
      fontSize: '14px',
      color: '#888',
      marginTop: '4px'
    },
    nav: {
      flex: 1,
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    navLink: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 16px',
      borderRadius: '8px',
      textDecoration: 'none',
      color: '#555',
      transition: 'all 0.2s ease',
      fontSize: '14px'
    },
    navLinkActive: {
      backgroundColor: 'rgba(26,26,46,0.05)',
      color: '#1a1a2e'
    },
    navIcon: {
      fontSize: '18px'
    },
    sidebarFooter: {
      padding: '16px',
      borderTop: '1px solid #e5e7eb'
    },
    userInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '12px'
    },
    avatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: 'rgba(26,26,46,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      fontWeight: 500,
      color: '#1a1a2e'
    },
    userName: {
      fontWeight: 500,
      fontSize: '14px',
      color: '#1a1a2e',
      margin: 0
    },
    userRole: {
      fontSize: '12px',
      color: '#888',
      margin: 0
    },
    logoutButton: {
      background: 'none',
      border: 'none',
      color: '#dc2626',
      fontSize: '14px',
      cursor: 'pointer',
      padding: 0,
      transition: 'color 0.2s ease',
      width: '100%',
      textAlign: 'left'
    },
    mainContent: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    header: {
      backgroundColor: '#ffffff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      padding: '16px 24px'
    },
    headerTitle: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: '#1a1a2e',
      fontFamily: "'Georgia', serif",
      margin: 0
    },
    main: {
      flex: 1,
      overflowY: 'auto',
      padding: '24px'
    },
    menuItems: [
      { path: '/dashboard', label: 'Dashboard', icon: '📊' },
      { path: '/dashboard/profile', label: 'Salon Profile', icon: '🏢' },
      { path: '/dashboard/services', label: 'Services', icon: '💆' },
      { path: '/dashboard/staff', label: 'Staff', icon: '👥' },
      { path: '/dashboard/hours', label: 'Working Hours', icon: '⏰' },
      { path: '/dashboard/appointments', label: 'Appointments', icon: '📅' },
    ]
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => {
    return window.location.pathname === path
  }

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <Link to="/" style={styles.logo}>
            Glamour<span style={styles.logoGold}>Hub</span>
          </Link>
          <p style={styles.sidebarSubtitle}>Salon Dashboard</p>
        </div>
        <nav style={styles.nav}>
          {styles.menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                ...styles.navLink,
                ...(isActive(item.path) ? styles.navLinkActive : {})
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.backgroundColor = 'rgba(26,26,46,0.05)'
                  e.currentTarget.style.color = '#1a1a2e'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#555'
                }
              }}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div style={styles.sidebarFooter}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {user?.first_name?.[0] || user?.email?.[0] || 'U'}
            </div>
            <div>
              <p style={styles.userName}>{user?.full_name || user?.email}</p>
              <p style={styles.userRole}>{user?.role || 'Salon Owner'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={styles.logoutButton}
            onMouseEnter={(e) => e.currentTarget.style.color = '#b91c1c'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#dc2626'}
          >
            Logout
          </button>
        </div>
      </aside>

      <div style={styles.mainContent}>
        <header style={styles.header}>
          <h1 style={styles.headerTitle}>Dashboard</h1>
        </header>
        <main style={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout