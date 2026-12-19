import express from "express"
import multer from "multer"
import { requireAdmin, requireSession } from "../utils/session.js"
import {
    adminApprove,
    adminGetReceipt,
    adminListOrders,
    adminReject,
    cancelOrder,
    createOrder,
    getMyOrders,
    getPlans,
    getWallet,
    submitUtr,
} from "../controllers/billing.controller.js"
import { adminListContacts, adminSetContactStatus } from "../controllers/contact.controller.js"

const billingRouter = express.Router()

// receipt screenshot: kept in memory, max 2 MB, one image
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
})

const receiptUpload = (req, res, next) => {
    upload.single("receipt")(req, res, (error) => {
        if (!error) return next()

        const message =
            error.code === "LIMIT_FILE_SIZE"
                ? "Receipt image must be under 2 MB."
                : "Invalid receipt upload."

        return res.status(400).json({ success: false, message })
    })
}

billingRouter.use(requireSession)

billingRouter.get("/plans", getPlans)
billingRouter.get("/wallet", getWallet)
billingRouter.get("/orders", getMyOrders)
billingRouter.post("/orders", createOrder)
billingRouter.post("/orders/:id/utr", receiptUpload, submitUtr)
billingRouter.post("/orders/:id/cancel", cancelOrder)

// admin
billingRouter.get("/admin/orders", requireAdmin, adminListOrders)
billingRouter.get("/admin/orders/:id/receipt", requireAdmin, adminGetReceipt)
billingRouter.post("/admin/orders/:id/approve", requireAdmin, adminApprove)
billingRouter.post("/admin/orders/:id/reject", requireAdmin, adminReject)
billingRouter.get("/admin/contacts", requireAdmin, adminListContacts)
billingRouter.post("/admin/contacts/:id/status", requireAdmin, adminSetContactStatus)

export default billingRouter
