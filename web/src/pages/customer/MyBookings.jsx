import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { appointmentAPI } from '../../services/api'
import { toast } from 'react-toastify'

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const styles = {
    section: {
      padding: '60px 20px',
      backgroundColor: '#f9fafb',
      minHeight: '80vh'
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto'
    },
    sectionTitle: {
      textAlign: 'center',
      marginBottom: '40px'
    },
    sectionTitleH2: {
      fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
      fontWeight: 700,
      color: '#1a1a2e',
      marginBottom: '8px',
      fontFamily: "'Georgia', serif"
    },
    sectionTitleP: {
      color: '#888',
      fontSize: '1.1rem'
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
    },
    emptyContainer: {
      textAlign: 'center',
      padding: '48px 0'
    },
    emptyText: {
      color: '#888',
      fontSize: '1.125rem',
      marginBottom: '16px'
    },
    emptyButton: {
      display: 'inline-block',
      padding: '10px 32px',
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      textDecoration: 'none',
      borderRadius: '8px',
      fontWeight: 500,
      transition: 'background 0.3s ease'
    },
    bookingsContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    bookingCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
      padding: '24px',
      transition: 'all 0.3s ease'
    },
    cardContent: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '16px'
    },
    cardLeft: {
      flex: 1
    },
    serviceName: {
      fontSize: '1.25rem',
      fontWeight: 600,
      color: '#1a1a2e',
      marginBottom: '4px'
    },
    salonName: {
      color: '#555',
      marginBottom: '8px'
    },
    detailsContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '16px',
      fontSize: '14px',
      color: '#888'
    },
    detailItem: {
      display: 'inline'
    },
    price: {
      fontWeight: 600,
      color: '#1a1a2e'
    },
    cardRight: {
      textAlign: 'right',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '8px'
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
    buttonContainer: {
      display: 'flex',
      gap: '8px',
      marginTop: '8px'
    },
    cancelButton: {
      padding: '6px 16px',
      backgroundColor: '#dc2626',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'background 0.3s ease'
    },
    viewButton: {
      padding: '6px 16px',
      backgroundColor: 'transparent',
      color: '#1a1a2e',
      textDecoration: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      border: '1px solid #e5e7eb',
      transition: 'all 0.3s ease'
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  const loadBookings = async () => {
    try {
      setLoading(true)
      const response = await appointmentAPI.getAppointments()
      setBookings(response.data.results || response.data || [])
    } catch (error) {
      console.error('Error loading bookings:', error)
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    
    try {
      await appointmentAPI.cancelAppointment(id, 'Cancelled by customer')
      toast.success('Booking cancelled successfully')
      loadBookings()
    } catch (error) {
      toast.error('Failed to cancel booking')
    }
  }

  const getStatusBadge = (status) => {
    return styles.badge(status)
  }

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
      </div>
    )
  }

  return (
    <div style={styles.section}>
      <div style={styles.container}>
        <div style={styles.sectionTitle}>
          <h2 style={styles.sectionTitleH2}>My Bookings</h2>
          <p style={styles.sectionTitleP}>View and manage your appointments</p>
        </div>

        {bookings.length === 0 ? (
          <div style={styles.emptyContainer}>
            <p style={styles.emptyText}>You don't have any bookings yet</p>
            <Link 
              to="/discover" 
              style={styles.emptyButton}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a1a2e'}
            >
              Browse Salons
            </Link>
          </div>
        ) : (
          <div style={styles.bookingsContainer}>
            {bookings.map((booking) => (
              <div 
                key={booking.id} 
                style={styles.bookingCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <div style={styles.cardContent}>
                  <div style={styles.cardLeft}>
                    <h3 style={styles.serviceName}>{booking.service_name}</h3>
                    <p style={styles.salonName}>{booking.salon_name}</p>
                    <div style={styles.detailsContainer}>
                      <span style={styles.detailItem}>📅 {booking.appointment_date}</span>
                      <span style={styles.detailItem}>⏰ {booking.start_time} - {booking.end_time}</span>
                      <span style={styles.detailItem}>💆 {booking.staff_name || 'Not assigned'}</span>
                      <span style={{...styles.detailItem, ...styles.price}}>₹{booking.total_price}</span>
                    </div>
                  </div>
                  <div style={styles.cardRight}>
                    <span style={getStatusBadge(booking.status)}>
                      {booking.status_display || booking.status}
                    </span>
                    <div style={styles.buttonContainer}>
                      {booking.status === 'PENDING' && (
                        <button 
                          style={styles.cancelButton}
                          onClick={() => handleCancel(booking.id)}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                        >
                          Cancel
                        </button>
                      )}
                      <Link 
                        to={`/salon/${booking.salon_slug || booking.salon}`}
                        style={styles.viewButton}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f3f4f6'
                          e.currentTarget.style.borderColor = '#1a1a2e'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent'
                          e.currentTarget.style.borderColor = '#e5e7eb'
                        }}
                      >
                        View Salon
                      </Link>
                    </div>
                  </div>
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

export default MyBookings