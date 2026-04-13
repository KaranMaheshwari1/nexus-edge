import axios from 'axios'

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

// Attach JWT token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexus_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
   console.log('--- API REQUEST ---')
   console.log('Full URL:', (config.baseURL || '') + config.url)
  console.log('URL:', (config.baseURL || '') + config.url)
  console.log('Method:', config.method)
  console.log('Headers:', config.headers)
  console.log('Data:', config.data)
  console.log(
  'Full URL:',
  window.location.origin + (config.baseURL || '') + config.url
)
  return config
})

// Handle 401 - redirect to login
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('nexus_token')
      localStorage.removeItem('nexus_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
