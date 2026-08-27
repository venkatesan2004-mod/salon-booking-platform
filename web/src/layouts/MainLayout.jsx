import React from 'react'
import { Outlet, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Chatbot from '../components/chatbot/Chatbot'
import { FaCompass, FaCalendarAlt, FaUser, FaSignOutAlt, FaSignInAlt, FaHome } from 'react-icons/fa'

const MainLayout = () => {
  const { isAuthenticated, user, logout } = useAuth()

  const styles = {
    layout: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    },
    header: {
      backgroundColor: '#ffffff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 50
    },
    headerContainer: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    logo: {
      fontSize: '1.5rem',
      fontWeight: 700,
      textDecoration: 'none',
      fontFamily: "'Georgia', serif",
      color: '#1a1a2e',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    logoGold: {
      color: '#d4af37'
    },
    nav: {
      display: 'flex',
      alignItems: 'center',
      gap: '24px'
    },
    navLink: {
      color: '#555',
      textDecoration: 'none',
      fontSize: '0.95rem',
      transition: 'color 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    btnPrimary: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '8px 20px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      textDecoration: 'none',
      borderRadius: '4px',
      fontSize: '0.9rem',
      fontWeight: 500,
      transition: 'background 0.3s ease',
      border: 'none',
      cursor: 'pointer'
    },
    userGreeting: {
      fontSize: '0.9rem',
      color: '#888',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    logoutBtn: {
      background: 'none',
      border: 'none',
      color: '#555',
      cursor: 'pointer',
      fontSize: '0.95rem',
      padding: 0,
      transition: 'color 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    main: {
      flexGrow: 1
    },
    footer: {
      backgroundColor: '#1A0A0A',
      color: '#ffffff',
      padding: '32px 20px'
    },
    footerContainer: {
      maxWidth: '1200px',
      margin: '0 auto',
      textAlign: 'center'
    },
    footerText: {
      margin: 0,
      fontSize: '0.9rem',
      opacity: 0.7
    },
    icon: {
      fontSize: '14px'
    }
  }

  return (
    <div style={styles.layout}>
      <header style={styles.header}>
        <div style={styles.headerContainer}>
          <Link to="/" style={styles.logo}>
            <FaHome style={{...styles.icon, color: '#d4af37'}} />
            Glamour<span style={styles.logoGold}>Hub</span>
          </Link>
          <nav style={styles.nav}>
            <Link 
              to="/discover" 
              style={styles.navLink}
              onMouseEnter={(e) => e.currentTarget.style.color = '#1a1a2e'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#555'}
            >
              <FaCompass style={styles.icon} />
              Discover
            </Link>
            {isAuthenticated && (
              <>
                <Link 
                  to="/my-bookings" 
                  style={styles.navLink}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#1a1a2e'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#555'}
                >
                  <FaCalendarAlt style={styles.icon} />
                  My Bookings
                </Link>
                <Link 
                  to="/profile" 
                  style={styles.navLink}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#1a1a2e'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#555'}
                >
                  <FaUser style={styles.icon} />
                  Profile
                </Link>
                <button 
                  onClick={logout} 
                  style={styles.logoutBtn}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#1a1a2e'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#555'}
                >
                  <FaSignOutAlt style={styles.icon} />
                  Logout
                </button>
              </>
            )}
            {!isAuthenticated ? (
              <Link 
                to="/login" 
                style={styles.btnPrimary}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
              >
                <FaSignInAlt style={styles.icon} />
                Sign In
              </Link>
            ) : (
              <span style={styles.userGreeting}>
                <FaUser style={styles.icon} />
                Welcome, {user?.first_name || 'User'} !
              </span>
            )}
          </nav>
        </div>
      </header>
      <main style={styles.main}>
        <Outlet />
      </main>
      <footer style={styles.footer}>
        <div style={styles.footerContainer}>
          <p style={styles.footerText}>© 2024 GlamourHub. All rights reserved.</p>
        </div>
      </footer>
      <Chatbot />
    </div>
  )
}

export default MainLayout