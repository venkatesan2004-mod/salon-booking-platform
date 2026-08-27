import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  const styles = {
    hero: {
      position: 'relative',
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
      color: '#ffffff',
      overflow: 'hidden'
    },
    heroOverlay: {
      position: 'absolute',
      inset: 0,
      opacity: 0.1,
      backgroundImage: "url('/src/assets/images/hero-pattern.png')",
      backgroundSize: 'cover'
    },
    heroContent: {
      position: 'relative',
      zIndex: 10,
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 20px',
      width: '100%'
    },
    heroTextContainer: {
      maxWidth: '600px'
    },
    heroTitle: {
      fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
      fontWeight: 700,
      lineHeight: 1.2,
      marginBottom: '24px',
      fontFamily: "'Georgia', serif"
    },
    heroTitleGold: {
      color: '#d4af37'
    },
    heroSubtext: {
      fontSize: 'clamp(1rem, 1.2vw, 1.25rem)',
      color: 'rgba(255,255,255,0.8)',
      marginBottom: '32px',
      maxWidth: '500px',
      lineHeight: 1.6
    },
    heroButtons: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px'
    },
    btnGold: {
      display: 'inline-block',
      padding: '14px 36px',
      backgroundColor: '#d4af37',
      color: '#1a1a2e',
      fontWeight: 600,
      textDecoration: 'none',
      borderRadius: '4px',
      fontSize: '1.1rem',
      transition: 'all 0.3s ease',
      border: 'none',
      cursor: 'pointer'
    },
    btnGoldHover: {
      backgroundColor: '#c5a028'
    },
    btnOutline: {
      display: 'inline-block',
      padding: '14px 36px',
      backgroundColor: 'transparent',
      color: '#ffffff',
      fontWeight: 600,
      textDecoration: 'none',
      borderRadius: '4px',
      fontSize: '1.1rem',
      border: '2px solid #ffffff',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    btnOutlineHover: {
      backgroundColor: '#ffffff',
      color: '#1a1a2e'
    },
    featuresSection: {
      padding: '80px 20px',
      backgroundColor: '#ffffff'
    },
    featuresContainer: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    featuresGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: '32px'
    },
    featureCard: {
      textAlign: 'center',
      padding: '24px'
    },
    featureIcon: {
      width: '64px',
      height: '64px',
      backgroundColor: 'rgba(26, 26, 46, 0.08)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 16px',
      fontSize: '28px'
    },
    featureTitle: {
      fontSize: '1.25rem',
      fontWeight: 600,
      marginBottom: '8px',
      fontFamily: "'Georgia', serif",
      color: '#1a1a2e'
    },
    featureDesc: {
      color: '#666',
      fontSize: '0.95rem',
      lineHeight: 1.5
    }
  }

  return (
    <div>
      <section style={styles.hero}>
        <div style={styles.heroOverlay}></div>
        <div style={styles.heroContent}>
          <div style={styles.heroTextContainer}>
            <h1 style={styles.heroTitle}>
              Where Beauty <br />
              <span style={styles.heroTitleGold}>Meets Luxury</span>
            </h1>
            <p style={styles.heroSubtext}>
              Discover premium salons, book expert stylists, and experience 
              the finest beauty services in your city.
            </p>
            <div style={styles.heroButtons}>
              <Link 
                to="/discover" 
                style={styles.btnGold}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#c5a028'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#d4af37'
                }}
              >
                Explore Salons
              </Link>
              <Link 
                to="/discover" 
                style={styles.btnOutline}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff'
                  e.currentTarget.style.color = '#1a1a2e'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#ffffff'
                }}
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section style={styles.featuresSection}>
        <div style={styles.featuresContainer}>
          <div style={styles.featuresGrid}>
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>💆</div>
              <h3 style={styles.featureTitle}>Expert Stylists</h3>
              <p style={styles.featureDesc}>Professional beauty experts at your service</p>
            </div>
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>📅</div>
              <h3 style={styles.featureTitle}>Easy Booking</h3>
              <p style={styles.featureDesc}>Book appointments in just a few clicks</p>
            </div>
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>✨</div>
              <h3 style={styles.featureTitle}>Premium Experience</h3>
              <p style={styles.featureDesc}>Luxury beauty services tailored for you</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home