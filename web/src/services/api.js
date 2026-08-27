import axios from 'axios'
import { toast } from 'react-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/refresh/`, {
            refresh: refreshToken,
          })
          const { access } = response.data
          localStorage.setItem('access_token', access)
          originalRequest.headers.Authorization = `Bearer ${access}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/login'
        toast.error('Session expired. Please login again.')
        return Promise.reject(refreshError)
      }
    }

    // Show error toast
    const errorMessage = error.response?.data?.detail || 
                        error.response?.data?.message || 
                        error.message || 
                        'Something went wrong'
    
    if (error.response?.status !== 401) {
      toast.error(errorMessage)
    }

    return Promise.reject(error)
  }
)

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  logout: () => api.post('/auth/logout/', { refresh: localStorage.getItem('refresh_token') }),
  refresh: (refreshToken) => api.post('/auth/refresh/', { refresh: refreshToken }),
  getMe: () => api.get('/auth/me/'),
  updateProfile: (data) => api.patch('/auth/update-profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
    getUsers: () => api.get('/auth/users/'),  

}

// Salon APIs
export const salonAPI = {
  getSalons: (params) => api.get('/salons/', { params }),
  getSalon: (slug) => api.get(`/salons/${slug}/`),
  createSalon: (data) => api.post('/salons/create/', data),
  updateSalon: (slug, data) => api.patch(`/salons/${slug}/update/`, data),
  deleteSalon: (slug) => api.delete(`/salons/${slug}/delete/`),
  getCategories: () => api.get('/salons/categories/'),
}

// Service APIs
export const serviceAPI = {
  getServices: (params) => api.get('/services/', { params }),
  getService: (slug) => api.get(`/services/${slug}/`),
  createService: (data) => api.post('/services/create/', data),
  updateService: (slug, data) => api.patch(`/services/${slug}/update/`, data),
  deleteService: (slug) => api.delete(`/services/${slug}/delete/`),
  getCategories: () => api.get('/services/categories/'),
}

// Staff APIs
export const staffAPI = {
  getStaff: (params) => api.get('/staff/', { params }),
  getStaffMember: (id) => api.get(`/staff/${id}/`),
  createStaff: (data) => api.post('/staff/create/', data),
  updateStaff: (id, data) => api.patch(`/staff/${id}/update/`, data),
  deleteStaff: (id) => api.delete(`/staff/${id}/delete/`),
  getWorkingHours: (staffId) => api.get(`/staff/${staffId}/working-hours/`),
  getLeaves: (staffId) => api.get(`/staff/${staffId}/leaves/`),
}

// Availability APIs
export const availabilityAPI = {
  getSlots: (params) => api.get('/availability/slots/', { params }),
}

// Appointment APIs
export const appointmentAPI = {
  getAppointments: () => api.get('/appointments/'),
  getAppointment: (id) => api.get(`/appointments/${id}/`),
  createAppointment: (data) => api.post('/appointments/create/', data),
  updateAppointment: (id, data) => api.patch(`/appointments/${id}/update/`, data),
  cancelAppointment: (id, reason) => api.post(`/appointments/${id}/cancel/`, { reason }),
  confirmAppointment: (id) => api.post(`/appointments/${id}/confirm/`),
  completeAppointment: (id) => api.post(`/appointments/${id}/complete/`),
  markNoShow: (id) => api.post(`/appointments/${id}/no-show/`),
}

// Review APIs
export const reviewAPI = {
  getReviews: (params) => api.get('/reviews/', { params }),
  createReview: (data) => api.post('/reviews/create/', data),
  updateReview: (id, data) => api.patch(`/reviews/${id}/update/`, data),
  deleteReview: (id) => api.delete(`/reviews/${id}/delete/`),
}

// Chatbot APIs
export const chatbotAPI = {
  sendMessage: (data) => api.post('/chatbot/message/', data),
  getConversations: () => api.get('/chatbot/conversations/'),
  getConversation: (id) => api.get(`/chatbot/conversations/${id}/`),
  deleteConversation: (id) => api.delete(`/chatbot/conversations/${id}/delete/`),
  getSuggestions: () => api.get('/chatbot/suggestions/'),
}

export default api