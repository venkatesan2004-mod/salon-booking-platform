import React, { useState, useEffect } from 'react'
import { authAPI } from '../../services/api'
import { toast } from 'react-toastify'

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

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
    searchContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexWrap: 'wrap'
    },
    searchInput: {
      padding: '8px 16px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      minWidth: '200px'
    },
    totalText: {
      color: '#888',
      fontSize: '14px',
      alignSelf: 'center'
    },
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
      minWidth: '700px'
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
    td: {
      padding: '16px',
      borderTop: '1px solid #f0f0f0'
    },
    userCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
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
      color: '#1a1a2e',
      flexShrink: 0
    },
    userName: {
      fontWeight: 500,
      color: '#1a1a2e',
      margin: 0
    },
    userEmail: {
      color: '#555',
      margin: 0
    },
    userPhone: {
      color: '#555'
    },
    badge: (color) => ({
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: color.bg,
      color: color.text
    }),
    joinedDate: {
      color: '#888',
      fontSize: '14px'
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

  const getRoleBadge = (role) => {
    const colors = {
      'ADMIN': { bg: '#fecaca', text: '#991b1b' },
      'SALON_OWNER': { bg: '#dbeafe', text: '#1e40af' },
      'SALON_MANAGER': { bg: '#d1fae5', text: '#065f46' },
      'STAFF': { bg: '#fef3c7', text: '#92400e' },
      'CUSTOMER': { bg: '#e0e7ff', text: '#3730a3' }
    }
    return styles.badge(colors[role] || { bg: '#f3f4f6', text: '#4b5563' })
  }

  const getStatusBadge = (isActive) => {
    return styles.badge(
      isActive 
        ? { bg: '#d1fae5', text: '#065f46' }
        : { bg: '#fecaca', text: '#991b1b' }
    )
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await authAPI.getUsers()
      setUsers(response.data.results || response.data || [])
    } catch (error) {
      console.error('Error loading users:', error)
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(search.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(search.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(search.toLowerCase())
  )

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
        <h2 style={styles.title}>Users Management</h2>
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#1a1a2e'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,26,46,0.08)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
          <span style={styles.totalText}>
            Total: {filteredUsers.length} users
          </span>
        </div>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead style={styles.tableHead}>
            <tr>
              <th style={styles.th}>User</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Phone</th>
              <th style={styles.th}>Role</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.emptyState}>
                  No users found
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <div style={styles.avatar}>
                        {user.first_name?.[0] || user.email?.[0] || 'U'}
                      </div>
                      <div>
                        <p style={styles.userName}>{user.full_name || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.userEmail}>{user.email}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.userPhone}>{user.phone || 'N/A'}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={getRoleBadge(user.role)}>
                      {user.role}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={getStatusBadge(user.is_active)}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.joinedDate}>
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </span>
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

export default AdminUsers