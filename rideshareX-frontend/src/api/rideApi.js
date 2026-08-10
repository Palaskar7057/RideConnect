import axiosClient from './axiosClient'

export const rideApi = {
  bookRide: (riderId, payload) => axiosClient.post(`/rides/book/${riderId}`, payload),
  getRide: (rideId) => axiosClient.get(`/rides/${rideId}`),
  getRiderHistory: (riderId) => axiosClient.get(`/rides/rider/${riderId}/history`),
  getDriverHistory: (driverId) => axiosClient.get(`/rides/driver/${driverId}/history`),
  startRide: (rideId, driverId) => axiosClient.put(`/rides/${rideId}/start/${driverId}`),
  completeRide: (rideId, driverId) => axiosClient.put(`/rides/${rideId}/complete/${driverId}`),
  cancelRide: (rideId, userId, reason) =>
    axiosClient.put(`/rides/${rideId}/cancel/${userId}`, reason ? { reason } : {}),
  rateRide: (rideId, riderId, payload) => axiosClient.post(`/rides/${rideId}/rate/${riderId}`, payload),
}
