import api from "../src/utils/axios.js"

const BASE = "/api/auth/billing"

// public (no login) - used on the home page
export const getPublicPlans = async () =>
    (await api.get("/api/auth/public-plans")).data

export const getPlans = async () => (await api.get(`${BASE}/plans`)).data

export const getWallet = async () => (await api.get(`${BASE}/wallet`)).data

export const getMyOrders = async () => (await api.get(`${BASE}/orders`)).data

export const createOrder = async (planId) =>
    (await api.post(`${BASE}/orders`, { planId })).data

// UTR + receipt screenshot (multipart)
export const submitUtr = async (orderId, utr, receiptFile) => {
    const form = new FormData()
    form.append("utr", utr)
    form.append("receipt", receiptFile)

    return (await api.post(`${BASE}/orders/${orderId}/utr`, form)).data
}

export const cancelOrder = async (orderId) =>
    (await api.post(`${BASE}/orders/${orderId}/cancel`)).data

// ---- admin ----
export const getAdminOrders = async (status = "submitted") =>
    (await api.get(`${BASE}/admin/orders`, { params: { status } })).data

export const approveOrder = async (orderId) =>
    (await api.post(`${BASE}/admin/orders/${orderId}/approve`)).data

export const rejectOrder = async (orderId, note) =>
    (await api.post(`${BASE}/admin/orders/${orderId}/reject`, { note })).data

// receipt image as a blob (needs the admin cookie, so <img src> can't be used directly)
export const getReceiptBlob = async (orderId) =>
    (await api.get(`${BASE}/admin/orders/${orderId}/receipt`, { responseType: "blob" })).data
