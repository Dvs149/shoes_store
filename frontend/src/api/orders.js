import api from './axios'
export const getMyOrders = () => api.get('/orders')
export const getOrder = id => api.get(`/orders/${id}`)
export const cancelOrder = id => api.post(`/orders/${id}/cancel`)
export const placeOrder = d => api.post('/orders', d)
export const adminGetOrders = params => api.get('/admin/orders', { params })
export const adminGetOrder = id => api.get(`/admin/orders/${id}`)
export const adminUpdateOrder = (id, d) => api.put(`/admin/orders/${id}`, d)
export const adminDeleteOrder = id => api.delete(`/admin/orders/${id}`)
