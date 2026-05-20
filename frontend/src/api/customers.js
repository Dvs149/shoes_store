import api from './axios'
export const adminGetCustomers = params => api.get('/admin/customers', { params })
export const adminGetCustomer = id => api.get(`/admin/customers/${id}`)
export const adminToggleCustomerStatus = id => api.patch(`/admin/customers/${id}/toggle-status`)
export const adminDeleteCustomer = id => api.delete(`/admin/customers/${id}`)
