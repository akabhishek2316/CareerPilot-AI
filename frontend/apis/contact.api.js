import api from "../src/utils/axios.js"

// public - no login needed
export const getSupportInfo = async () =>
    (await api.get("/api/auth/support-info")).data

export const sendContactMessage = async (payload) =>
    (await api.post("/api/auth/contact", payload)).data

// ---- admin ----
export const getAdminContacts = async (status = "") =>
    (await api.get("/api/auth/billing/admin/contacts", {
        params: status ? { status } : {}
    })).data

export const setContactStatus = async (id, status) =>
    (await api.post(`/api/auth/billing/admin/contacts/${id}/status`, { status })).data
