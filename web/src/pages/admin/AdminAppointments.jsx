import React, { useState, useEffect } from 'react'
import { appointmentAPI } from '../../services/api'
import { toast } from 'react-toastify'

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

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
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-primary">All Appointments</h2>
        <div className="flex gap-2">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === opt.value 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-100 text-secondary hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4">Customer</th>
              <th className="text-left p-4">Salon</th>
              <th className="text-left p-4">Service</th>
              <th className="text-left p-4">Date & Time</th>
              <th className="text-left p-4">Staff</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Price</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-8 text-light">
                  No appointments found
                </td>
              </tr>
            ) : (
              filteredAppointments.map((appt) => (
                <tr key={appt.id} className="border-t border-border-light">
                  <td className="p-4">
                    <div>
                      <p className="font-medium">{appt.customer_name || 'Customer'}</p>
                      <p className="text-sm text-light">{appt.customer_email}</p>
                    </div>
                  </td>
                  <td className="p-4">{appt.salon_name}</td>
                  <td className="p-4">{appt.service_name}</td>
                  <td className="p-4">
                    <div>
                      <p>{appt.appointment_date}</p>
                      <p className="text-sm text-light">{appt.start_time} - {appt.end_time}</p>
                    </div>
                  </td>
                  <td className="p-4">{appt.staff_name || 'Not assigned'}</td>
                  <td className="p-4">
                    <span className={`badge ${
                      appt.status === 'PENDING' ? 'badge-warning' :
                      appt.status === 'CONFIRMED' ? 'badge-success' :
                      appt.status === 'COMPLETED' ? 'badge-info' :
                      'badge-error'
                    }`}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="p-4 font-medium">₹{appt.total_price}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminAppointments