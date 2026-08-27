import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { salonAPI, serviceAPI, staffAPI, availabilityAPI, appointmentAPI } from '../../services/api'
import { toast } from 'react-toastify'
import { format, addDays, isPast, startOfDay } from 'date-fns'

const BookingFlow = () => {
  const { salonSlug } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  
  // Form data
  const [salon, setSalon] = useState(null)
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  
  const [selectedService, setSelectedService] = useState(null)
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [notes, setNotes] = useState('')
  
  const [bookingSummary, setBookingSummary] = useState(null)

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [salonRes, servicesRes, staffRes] = await Promise.all([
          salonAPI.getSalon(salonSlug),
          serviceAPI.getServices({ salon: salonSlug }),
          staffAPI.getStaff({ salon: salonSlug })
        ])
        
        setSalon(salonRes.data)
        setServices(servicesRes.data.results || servicesRes.data || [])
        setStaff(staffRes.data.results || staffRes.data || [])
        
        // Preselect from location state if available
        if (location.state?.serviceId) {
          const service = servicesRes.data.results?.find(s => s.id === location.state.serviceId) || 
                         servicesRes.data?.find(s => s.id === location.state.serviceId)
          if (service) {
            setSelectedService(service)
          }
        }
        if (location.state?.staffId) {
          const staffMember = staffRes.data.results?.find(s => s.id === location.state.staffId) || 
                             staffRes.data?.find(s => s.id === location.state.staffId)
          if (staffMember) {
            setSelectedStaff(staffMember)
          }
        }
      } catch (error) {
        console.error('Error loading data:', error)
        toast.error('Failed to load booking data')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [salonSlug, location])

  // Load availability when service and date are selected
  useEffect(() => {
    if (selectedService && selectedDate) {
      loadAvailability()
    }
  }, [selectedService, selectedDate, selectedStaff])

  const loadAvailability = async () => {
    try {
      setLoading(true)
      const params = {
        salon_id: salon?.id,
        service_id: selectedService?.id,
        date: format(selectedDate, 'yyyy-MM-dd')
      }
      if (selectedStaff) {
        params.staff_id = selectedStaff.id
      }
      const response = await availabilityAPI.getSlots(params)
      setAvailableSlots(response.data.available_slots || [])
    } catch (error) {
      console.error('Error loading availability:', error)
      toast.error('Failed to load availability')
    } finally {
      setLoading(false)
    }
  }

  const handleServiceSelect = (service) => {
    setSelectedService(service)
    setSelectedSlot(null)
    setAvailableSlots([])
  }

  const handleStaffSelect = (staffMember) => {
    setSelectedStaff(staffMember)
    setSelectedSlot(null)
    setAvailableSlots([])
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot)
  }

  const handleConfirmBooking = async () => {
    if (!user) {
      toast.error('Please login to book')
      navigate('/login')
      return
    }

    try {
      setLoading(true)
      const bookingData = {
        salon: salon.id,
        service: selectedService.id,
        staff: selectedStaff?.id || null,
        appointment_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: selectedSlot.start_time,
        customer_notes: notes
      }

      const response = await appointmentAPI.createAppointment(bookingData)
      
      setBookingSummary({
        ...response.data,
        service_name: selectedService.name,
        staff_name: selectedStaff?.display_name || 'Not assigned',
        salon_name: salon.name
      })
      
      setStep(4) // Success step
      toast.success('Booking confirmed! 🎉')
    } catch (error) {
      console.error('Booking error:', error)
      toast.error(error.response?.data?.error || 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { number: 1, label: 'Service' },
    { number: 2, label: 'Stylist' },
    { number: 3, label: 'Date & Time' },
    { number: 4, label: 'Confirm' }
  ]

  // Generate next 7 days for date selection
  const getAvailableDates = () => {
    const dates = []
    for (let i = 0; i < 7; i++) {
      const date = addDays(new Date(), i)
      if (!isPast(startOfDay(date)) || i === 0) {
        dates.push(date)
      }
    }
    return dates
  }

  if (loading && !salon) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="max-w-3xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {steps.map((s) => (
              <div key={s.number} className="flex-1 text-center">
                <div className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center font-semibold ${
                  step >= s.number ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {s.number}
                </div>
                <p className="text-sm mt-2 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="relative mt-2">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Step 1: Select Service */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-primary mb-4">Select a Service</h2>
            <p className="text-light mb-6">Choose the service you'd like to book</p>
            
            <div className="space-y-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  className={`p-4 border rounded-xl cursor-pointer transition-all ${
                    selectedService?.id === service.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border-light hover:border-primary/50'
                  }`}
                  onClick={() => handleServiceSelect(service)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold">{service.name}</h4>
                      <p className="text-light text-sm">{service.duration_minutes} min</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-primary">₹{service.final_price}</p>
                      {service.is_discounted && (
                        <span className="text-xs line-through text-light">₹{service.price}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-6">
              <button
                className="btn btn-primary"
                disabled={!selectedService}
                onClick={() => setStep(2)}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Select Stylist */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-primary mb-4">Choose a Stylist</h2>
            <p className="text-light mb-6">Select your preferred stylist or choose "Any"</p>

            <div className="space-y-3">
              <div
                className={`p-4 border rounded-xl cursor-pointer transition-all ${
                  !selectedStaff ? 'border-primary bg-primary/5' : 'border-border-light hover:border-primary/50'
                }`}
                onClick={() => setSelectedStaff(null)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-2xl">
                    👤
                  </div>
                  <div>
                    <h4 className="font-semibold">Any Stylist</h4>
                    <p className="text-light text-sm">Best available stylist will be assigned</p>
                  </div>
                </div>
              </div>

              {staff.map((member) => (
                <div
                  key={member.id}
                  className={`p-4 border rounded-xl cursor-pointer transition-all ${
                    selectedStaff?.id === member.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border-light hover:border-primary/50'
                  }`}
                  onClick={() => handleStaffSelect(member)}
                >
                  <div className="flex items-center gap-4">
                    {member.profile_image ? (
                      <img 
                        src={member.profile_image} 
                        alt={member.display_name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
                        💆
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold">{member.display_name}</h4>
                      <p className="text-light text-sm">{member.specialization}</p>
                      <div className="flex items-center gap-2 text-sm">
                        {member.rating > 0 && (
                          <span className="flex items-center gap-1">
                            <span className="text-gold">⭐</span>
                            {member.rating}
                          </span>
                        )}
                        <span className="text-light">•</span>
                        <span className="text-light">{member.experience_years} years</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-6">
              <button className="btn btn-ghost" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setStep(3)}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Select Date & Time */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-primary mb-4">Select Date & Time</h2>
            <p className="text-light mb-6">Choose when you'd like to visit</p>

            {/* Date Selection */}
            <div className="mb-6">
              <label className="block font-medium mb-3">Select Date</label>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {getAvailableDates().map((date) => (
                  <button
                    key={date.toISOString()}
                    className={`flex-shrink-0 px-4 py-3 rounded-xl border text-center transition-all ${
                      selectedDate && format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                        ? 'border-primary bg-primary text-white'
                        : 'border-border-light hover:border-primary/50'
                    }`}
                    onClick={() => handleDateSelect(date)}
                  >
                    <p className="text-sm font-medium">
                      {format(date, 'EEE')}
                    </p>
                    <p className="text-lg font-bold">
                      {format(date, 'dd')}
                    </p>
                    <p className="text-xs">
                      {format(date, 'MMM')}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div>
                <label className="block font-medium mb-3">Available Time Slots</label>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="spinner-sm"></div>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <p className="text-light text-center py-8">No slots available for this date</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        className={`p-3 rounded-xl border text-center transition-all ${
                          selectedSlot === slot
                            ? 'border-primary bg-primary text-white'
                            : 'border-border-light hover:border-primary/50'
                        }`}
                        onClick={() => handleSlotSelect(slot)}
                      >
                        <p className="font-semibold">{slot.start_time}</p>
                        <p className="text-xs opacity-75">- {slot.end_time}</p>
                        {slot.staff_name && (
                          <p className="text-xs mt-1 opacity-75">{slot.staff_name}</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            <div className="mt-6">
              <label className="block font-medium mb-2">Additional Notes (Optional)</label>
              <textarea
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-primary"
                rows="3"
                placeholder="Any special requests or notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-between mt-6">
              <button className="btn btn-ghost" onClick={() => setStep(2)}>
                Back
              </button>
              <button
                className="btn btn-primary"
                disabled={!selectedSlot}
                onClick={() => setStep(4)}
              >
                Review Booking
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirm Booking */}
        {step === 4 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-primary mb-4">Confirm Booking</h2>
            <p className="text-light mb-6">Review your booking details</p>

            <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
              <div className="flex justify-between">
                <span className="text-secondary">Salon</span>
                <span className="font-medium">{salon?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Service</span>
                <span className="font-medium">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Stylist</span>
                <span className="font-medium">{selectedStaff?.display_name || 'Any'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Date</span>
                <span className="font-medium">{format(selectedDate, 'EEEE, MMMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Time</span>
                <span className="font-medium">{selectedSlot?.start_time} - {selectedSlot?.end_time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Duration</span>
                <span className="font-medium">{selectedService?.duration_minutes} minutes</span>
              </div>
              <div className="flex justify-between border-t pt-4">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-primary text-xl">₹{selectedService?.final_price}</span>
              </div>
              {notes && (
                <div className="border-t pt-4">
                  <span className="text-secondary">Notes</span>
                  <p className="mt-1">{notes}</p>
                </div>
              )}
            </div>

            <div className="flex justify-between mt-6">
              <button className="btn btn-ghost" onClick={() => setStep(3)}>
                Back
              </button>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleConfirmBooking}
                disabled={loading}
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        )}

        {/* Success Page */}
        {step === 5 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">✅</span>
            </div>
            <h2 className="text-3xl font-primary mb-2">Booking Confirmed!</h2>
            <p className="text-light mb-6">Your appointment has been successfully booked.</p>
            
            {bookingSummary && (
              <div className="text-left p-4 bg-gray-50 rounded-xl mb-6">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary">Booking ID</span>
                    <span className="font-mono">#{bookingSummary.id?.slice(0, 8)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">Status</span>
                    <span className="badge badge-success">Confirmed</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-4">
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/my-bookings')}
              >
                View My Bookings
              </button>
              <button 
                className="btn btn-outline"
                onClick={() => navigate(`/salon/${salonSlug}`)}
              >
                Back to Salon
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BookingFlow