import React, { useState, useEffect } from 'react'
import { appointmentAPI } from '../../services/api'
import { toast } from 'react-toastify'

const SalonAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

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
    filterContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px'
    },
    filterButton: (isActive) => ({
      padding: '6px 16px',
      borderRadius: '9999px',
      fontSize: '14px',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: isActive ? '#1a1a2e' : '#f3f4f6',
      color: isActive ? '#ffffff' : '#555'
    }),
    tableContainer: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      overflow: 'hidden',
      overflowX: 'auto'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '800px'
    },
    tableHead: {
      backgroundColor: '#f9fafb'
    },
    th: {
      textAlign: 'left',
      padding: '16px',
      fontWeight: 600,
      color: '#555',
      fontSize: '14px'
    },
    thRight: {
      textAlign: 'right',
      padding: '16px',
      fontWeight: 600,
      color: '#555',
      fontSize: '14px'
    },
    td: {
      padding: '16px',
      borderTop: '1px solid #f0f0f0'
    },
    tdRight: {
      padding: '16px',
      borderTop: '1px solid #f0f0f0',
      textAlign: 'right'
    },
    customerName: {
      fontWeight: 500,
      color: '#1a1a2e',
      margin: 0
    },
    customerEmail: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    serviceName: {
      color: '#1a1a2e'
    },
    dateText: {
      margin: 0,
      color: '#1a1a2e'
    },
    timeText: {
      fontSize: '14px',
      color: '#888',
      margin: 0
    },
    staffName: {
      color: '#555'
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
    actionButton: (color) => ({
      background: 'none',
      border: 'none',
      color: color,
      cursor: 'pointer',
      fontSize: '14px',
      padding: '4px 8px',
      transition: 'color 0.2s ease'
    }),
    actionButtonDanger: {
      background: 'none',
      border: 'none',
      color: '#dc2626',
      cursor: 'pointer',
      fontSize: '14px',
      padding: '4px 8px',
      transition: 'color 0.2s ease'
    },
    emptyState: {
      textAlign: 'center',
      padding: '32px',
      color: '#888'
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
    loadAppointments()
  }, [])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const response = await appointmentAPI.getAppointments()
      setAppointments(response.data.results || response.data || [])
    } catch (error) {
      console.error('Error loading appointments:', error)
      toast.error('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      if (status === 'CONFIRMED') {
        await appointmentAPI.confirmAppointment(id)
      } else if (status === 'COMPLETED') {
        await appointmentAPI.completeAppointment(id)
      } else if (status === 'CANCELLED') {
        await appointmentAPI.cancelAppointment(id, 'Cancelled by salon')
      } else if (status === 'NO_SHOW') {
        await appointmentAPI.markNoShow(id)
      }
      toast.success(`Appointment ${status.toLowerCase()} successfully`)
      loadAppointments()
    } catch (error) {
      toast.error('Failed to update appointment')
    }
  }

  const filteredAppointments = filter === 'ALL' 
    ? appointments 
    : appointments.filter(a => a.status === filter)

  const statusOptions = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'NO_SHOW', label: 'No Show' }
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
        <h2 style={styles.title}>Appointments</h2>
        <div style={styles.filterContainer}>
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              style={styles.filterButton(filter === opt.value)}
              onMouseEnter={(e) => {
                if (filter !== opt.value) {
                  e.currentTarget.style.backgroundColor = '#e5e7eb'
                }
              }}
              onMouseLeave={(e) => {
                if (filter !== opt.value) {
                  e.currentTarget.style.backgroundColor = '#f3f4f6'
                }
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead style={styles.tableHead}>
            <tr>
              <th style={styles.th}>Customer</th>
              <th style={styles.th}>Service</th>
              <th style={styles.th}>Date & Time</th>
              <th style={styles.th}>Staff</th>
              <th style={styles.th}>Status</th>
              <th style={styles.thRight}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.emptyState}>
                  No appointments found
                </td>
              </tr>
            ) : (
              filteredAppointments.map((appt) => (
                <tr key={appt.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                  <td style={styles.td}>
                    <div>
                      <p style={styles.customerName}>{appt.customer_name || 'Customer'}</p>
                      <p style={styles.customerEmail}>{appt.customer_email}</p>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.serviceName}>{appt.service_name}</span>
                  </td>
                  <td style={styles.td}>
                    <div>
                      <p style={styles.dateText}>{appt.appointment_date}</p>
                      <p style={styles.timeText}>{appt.start_time} - {appt.end_time}</p>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.staffName}>{appt.staff_name || 'Not assigned'}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge(appt.status)}>
                      {appt.status}
                    </span>
                  </td>
                  <td style={styles.tdRight}>
                    {appt.status === 'PENDING' && (
                      <>
                        <button 
                          style={styles.actionButton('#059669')}
                          onClick={() => handleStatusUpdate(appt.id, 'CONFIRMED')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#047857'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#059669'}
                        >
                          Confirm
                        </button>
                        <button 
                          style={styles.actionButtonDanger}
                          onClick={() => handleStatusUpdate(appt.id, 'CANCELLED')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#b91c1c'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#dc2626'}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {appt.status === 'CONFIRMED' && (
                      <>
                        <button 
                          style={styles.actionButton('#059669')}
                          onClick={() => handleStatusUpdate(appt.id, 'COMPLETED')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#047857'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#059669'}
                        >
                          Complete
                        </button>
                        <button 
                          style={styles.actionButton('#d97706')}
                          onClick={() => handleStatusUpdate(appt.id, 'NO_SHOW')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#b45309'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#d97706'}
                        >
                          No Show
                        </button>
                        <button 
                          style={styles.actionButtonDanger}
                          onClick={() => handleStatusUpdate(appt.id, 'CANCELLED')}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#b91c1c'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#dc2626'}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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

export default SalonAppointments