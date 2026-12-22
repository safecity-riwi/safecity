import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 10000,
  responseType: 'json',
  headers: {
    Accept: 'application/json',
  },
})

export default apiClient
