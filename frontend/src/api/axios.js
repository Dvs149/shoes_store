import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let redirecting = false

api.interceptors.response.use(res => res, err => {
  const { status, data } = err.response ?? {}
  const isDeactivated = status === 403 && data?.error === 'account_deactivated'
  const isUnauthenticated = status === 401

  if ((isDeactivated || isUnauthenticated) && !redirecting) {
    redirecting = true
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    if (isDeactivated) {
      toast.error('Your account has been deactivated. Please contact support.', { duration: 4000 })
    } else {
      toast.error('Your session has expired. Please sign in again.', { duration: 3000 })
    }

    setTimeout(() => { window.location.href = '/login' }, 1500)

    // Return a never-settling promise so components don't fire their own error toasts
    return new Promise(() => {})
  }

  return Promise.reject(err)
})

export default api
