import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

const axiosClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('rsx_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiMessage = error?.response?.data?.message
    const status = error?.response?.status

    if (status === 401) {
      localStorage.removeItem('rsx_token')
      localStorage.removeItem('rsx_user')
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }

    return Promise.reject({
      status,
      message: apiMessage || error.message || 'Something went wrong. Please try again.',
    })
  }
)

export default axiosClient
