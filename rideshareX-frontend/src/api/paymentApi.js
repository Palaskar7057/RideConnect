import axiosClient from './axiosClient'

export const paymentApi = {
  pay: (userId, payload) => axiosClient.post(`/payments/pay/${userId}`, payload),
  getUserPayments: (userId) => axiosClient.get(`/payments/user/${userId}`),
  getRidePayment: (rideId) => axiosClient.get(`/payments/ride/${rideId}`),
}
