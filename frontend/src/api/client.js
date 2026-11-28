import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const saved = sessionStorage.getItem('spendwise_auth')
  if (saved) {
    try {
      const { token } = JSON.parse(saved)
      if (token) config.headers.Authorization = `Bearer ${token}`
    } catch {
      sessionStorage.removeItem('spendwise_auth')
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isProtectedEndpoint = /^\/?(categories|expenses|reports)(\/|$)/.test(url)
    if (isProtectedEndpoint && error.response?.status === 401 && sessionStorage.getItem('spendwise_auth')) {
      sessionStorage.removeItem('spendwise_auth')
      window.dispatchEvent(new Event('spendwise:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error) {
  const payload = error?.response?.data
  if (typeof payload === 'string' && payload.trim()) return payload
  if (payload?.message) return payload.message
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
  if (!error?.response && error?.message && !error?.code) return error.message
  if (!error?.response) return 'Could not reach the SpendWise API. Check that the backend is running.'
  return `Request failed (${error.response.status}). Please try again.`
}

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials).then((response) => response.data),
  register: (credentials) => api.post('/auth/register', credentials).then((response) => response.data),
}

export const categoryApi = {
  list: () => api.get('/categories').then((response) => response.data),
  create: (category) => api.post('/categories', category).then((response) => response.data),
  update: (id, category) => api.put(`/categories/${id}`, category).then((response) => response.data),
  remove: (id) => api.delete(`/categories/${id}`),
}

export const expenseApi = {
  listForUser: (userId) => api.get(`/expenses/user/${encodeURIComponent(userId)}`).then((response) => response.data),
  create: (expense) => api.post('/expenses', expense).then((response) => response.data),
  remove: (id) => api.delete(`/expenses/${id}`),
}

export const reportApi = {
  history: (userId) => api.get(`/reports/user/${encodeURIComponent(userId)}`).then((response) => response.data),
  generate: (userId) => api.post(`/reports/generate/${encodeURIComponent(userId)}`).then((response) => response.data),
}

export default api
