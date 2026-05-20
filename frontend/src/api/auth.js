import api from './axios'
export const login = d => api.post('/login', d)
export const register = d => api.post('/register', d)
export const logout = () => api.post('/logout')
export const getMe = () => api.get('/me')
