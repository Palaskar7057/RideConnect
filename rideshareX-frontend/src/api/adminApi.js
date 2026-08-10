import axiosClient from './axiosClient'

export const adminApi = {
  getAllDrivers: () => axiosClient.get('/admin/drivers'),
  verifyDriver: (driverId, status) =>
    axiosClient.put(`/admin/drivers/${driverId}/verify`, null, { params: { status } }),
}
