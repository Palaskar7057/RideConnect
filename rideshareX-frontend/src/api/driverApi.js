import axiosClient from './axiosClient'

export const driverApi = {
  registerDriver: (userId, payload) => axiosClient.post(`/drivers/register/${userId}`, payload),
  getDriver: (driverId) => axiosClient.get(`/drivers/${driverId}`),
  getDriverByUser: (userId) => axiosClient.get(`/drivers/user/${userId}`),
  getAvailableDrivers: () => axiosClient.get('/drivers/available'),
  updateLocation: (driverId, payload) => axiosClient.put(`/drivers/${driverId}/location`, payload),
  updateStatus: (driverId, payload) => axiosClient.put(`/drivers/${driverId}/status`, payload),
}
