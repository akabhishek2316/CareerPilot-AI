import crypto from "crypto"
import Order from "../models/order.model.js"
import User from "../models/user.model.js"
import { PLANS, getPlan } from "../configs/plans.js"
import { saveSession } from "../utils/session.js"
import { safeMessage } from "../utils/safeError.js"

const ORDER_EXPIRY_MS = 30 * 60 * 1000 // unpaid order is released after 30 min

// detect real image type from the first bytes (do not trust the file name)
const detectImageType = (buf) => {
    if (!buf || buf.length < 12) return null
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg"
    if (buf.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png"
    if (
        buf.slice(0, 4).toString("ascii") === "RIFF" &&
        buf.slice(8, 12).toString("ascii") === "WEBP"
    ) return "image/webp"
    return null
}

const toRupees = (paise) => (paise / 100).toFixed(2)

const isAdminEmail = (email = "") =>
    (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
        .includes(email.toLowerCase())

// order -> response shape (adds UPI link for unpaid orders)
const serializeOrder = (order) => {
    const o = order.toObject ? order.toObject() : order

    const result = {
        _id: o._id,
        orderCode: o.orderCode,
        planId: o.planId,
        planName: o.planName,
        coins: o.coins,
        amount: toRupees(o.amountPaise),
        // breakdown shown to the user: plan price + small verification charge
        baseAmount: toRupees(o.baseAmountPaise),
        verificationCharge: toRupees(o.amountPaise - o.baseAmountPaise),
        hasReceipt: Boolean(o.hasReceipt),
        status: o.status,
        utr: o.utr,
        expiresAt: o.expiresAt,
        submittedAt: o.submittedAt,
        reviewNote: o.reviewNote,
        createdAt: o.createdAt,
    }

    if (o.status === "pending_payment") {
        const params = new URLSearchParams({
            pa: process.env.UPI_ID || "",
            pn: process.env.UPI_NAME || "FresherAI",
            am: toRupees(o.amountPaise),
            cu: "INR",
            tn: `FresherAI ${o.orderCode}`,
            tr: o.orderCode,
        })

        result.upi = {
            id: process.env.UPI_ID || "",
            name: process.env.UPI_NAME || "FresherAI",
            link: `upi://pay?${params.toString()}`,
        }
    }

    return result
}

// frees the unique amount of unpaid orders that timed out
const expireOldOrders = () =>
    Order.updateMany(
        { status: "pending_payment", expiresAt: { $lt: new Date() } },
        { $set: { status: "expired", active: false } }
    )

// ---------------- user side ----------------

export const getPlans = async (req, res) => {
    const user = await User.findById(req.session.userId)

    return res.status(200).json({
        success: true,
        plans: Object.values(PLANS).map((plan) => ({
            ...plan,
            price: plan.pricePaise / 100,
        })),
        currentPlan: user?.plan || "free",
        interviewCoin: user?.interviewCoin ?? 0,
        upiConfigured: Boolean(process.env.UPI_ID),
    })
}

// public (no login): plans shown on the landing page
export const getPublicPlans = async (req, res) => {
    return res.status(200).json({
        success: true,
        plans: Object.values(PLANS).map((plan) => ({
            ...plan,
            price: plan.pricePaise / 100,
        })),
    })
}

// fresh coins from DB (also refreshes the session so /api/me is correct)
export const getWallet = async (req, res) => {
    const user = await User.findById(req.session.userId)

    if (!user) {
        return res.status(404).json({ success: false, message: "User not found" })
    }

    await saveSession(req.sessionId, user)

    return res.status(200).json({
        success: true,
        interviewCoin: user.interviewCoin,
        plan: user.plan,
        isAdmin: isAdminEmail(user.email),
    })
}

export const createOrder = async (req, res) => {
    try {
        if (!process.env.UPI_ID) {
            return res.status(503).json({
                success: false,
                message: "Payments are not configured yet (UPI_ID missing).",
            })
        }

        const plan = getPlan(req.body?.planId)

        if (!plan || plan.pricePaise <= 0) {
            return res.status(400).json({ success: false, message: "Invalid plan" })
        }

        await expireOldOrders()

        // reuse the user's running order for the same plan
        const existing = await Order.findOne({
            userId: req.session.userId,
            planId: plan.id,
            status: "pending_payment",
        })

        if (existing) {
            return res.status(200).json({ success: true, order: serializeOrder(existing) })
        }

        const user = await User.findById(req.session.userId)

        // pick an unused amount: price + 1..99 paise  (e.g. 199.37)
        for (let attempt = 0; attempt < 5; attempt++) {
            const used = new Set(
                await Order.find({ baseAmountPaise: plan.pricePaise, active: true })
                    .distinct("amountPaise")
            )

            const free = []
            for (let n = 1; n <= 99; n++) {
                if (!used.has(plan.pricePaise + n)) free.push(n)
            }

            if (!free.length) {
                return res.status(429).json({
                    success: false,
                    message: "Too many payments in progress. Please try again in a few minutes.",
                })
            }

            const extra = free[crypto.randomInt(free.length)]

            try {
                const order = await Order.create({
                    orderCode: "FAI" + crypto.randomBytes(4).toString("hex").toUpperCase(),
                    userId: req.session.userId,
                    userName: user?.name,
                    userEmail: user?.email,
                    planId: plan.id,
                    planName: plan.name,
                    coins: plan.coins,
                    baseAmountPaise: plan.pricePaise,
                    amountPaise: plan.pricePaise + extra,
                    expiresAt: new Date(Date.now() + ORDER_EXPIRY_MS),
                })

                return res.status(201).json({ success: true, order: serializeOrder(order) })
            } catch (error) {
                if (error.code !== 11000) throw error // only retry amount collisions
            }
        }

        return res.status(409).json({
            success: false,
            message: "Could not reserve an amount. Please try again.",
        })
    } catch (error) {
        console.error("create order error:", error)
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}

export const submitUtr = async (req, res) => {
    try {
        const utr = String(req.body?.utr || "").trim()

        if (!/^\d{12}$/.test(utr)) {
            return res.status(400).json({
                success: false,
                message: "UTR / transaction ID must be exactly 12 digits.",
            })
        }

        const receiptType = detectImageType(req.file?.buffer)

        if (!req.file || !receiptType) {
            return res.status(400).json({
                success: false,
                message: "Please upload your payment receipt (JPG, PNG or WEBP image).",
            })
        }

        const order = await Order.findOne({
            _id: req.params.id,
            userId: req.session.userId,
        })

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" })
        }

        if (!["pending_payment", "expired"].includes(order.status)) {
            return res.status(400).json({
                success: false,
                message: `Order is already ${order.status.replace("_", " ")}.`,
            })
        }

        order.utr = utr
        order.hasReceipt = true
        order.receiptType = receiptType
        order.receiptData = req.file.buffer
        order.status = "submitted"
        order.submittedAt = new Date()
        // a late payment (expired order) no longer reserves its amount
        if (order.expiresAt < new Date()) order.active = false

        try {
            await order.save()
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "This UTR has already been used for another order.",
                })
            }
            throw error
        }

        return res.status(200).json({ success: true, order: serializeOrder(order) })
    } catch (error) {
        console.error("submit utr error:", error)
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}

export const cancelOrder = async (req, res) => {
    const order = await Order.findOneAndUpdate(
        { _id: req.params.id, userId: req.session.userId, status: "pending_payment" },
        { $set: { status: "expired", active: false } },
        { new: true }
    )

    if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" })
    }

    return res.status(200).json({ success: true })
}

export const getMyOrders = async (req, res) => {
    await expireOldOrders()

    const orders = await Order.find({ userId: req.session.userId })
        .sort({ createdAt: -1 })
        .limit(20)

    return res.status(200).json({
        success: true,
        orders: orders.map(serializeOrder),
    })
}

// ---------------- admin side ----------------

export const adminListOrders = async (req, res) => {
    await expireOldOrders()

    const { status } = req.query
    const filter = status && status !== "all" ? { status } : {}

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100)

    return res.status(200).json({
        success: true,
        orders: orders.map((order) => ({
            ...serializeOrder(order),
            userName: order.userName,
            userEmail: order.userEmail,
        })),
    })
}

export const adminApprove = async (req, res) => {
    try {
        // atomic: an order can be approved only once -> coins are never added twice
        const order = await Order.findOneAndUpdate(
            { _id: req.params.id, status: "submitted" },
            {
                $set: {
                    status: "paid",
                    active: false,
                    reviewedBy: req.session.email,
                    reviewedAt: new Date(),
                },
            },
            { new: true }
        )

        if (!order) {
            return res.status(409).json({
                success: false,
                message: "Order not found or already reviewed.",
            })
        }

        await User.findByIdAndUpdate(order.userId, {
            $inc: { interviewCoin: order.coins },
            $set: { plan: order.planId },
        })

        return res.status(200).json({ success: true, order: serializeOrder(order) })
    } catch (error) {
        console.error("approve error:", error)
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}

export const adminReject = async (req, res) => {
    const order = await Order.findOneAndUpdate(
        { _id: req.params.id, status: "submitted" },
        {
            $set: {
                status: "rejected",
                active: false,
                reviewNote: String(req.body?.note || "Payment not received").slice(0, 200),
                reviewedBy: req.session.email,
                reviewedAt: new Date(),
            },
        },
        { new: true }
    )

    if (!order) {
        return res.status(409).json({
            success: false,
            message: "Order not found or already reviewed.",
        })
    }

    return res.status(200).json({ success: true, order: serializeOrder(order) })
}

export const adminGetReceipt = async (req, res) => {
    const order = await Order.findById(req.params.id).select("+receiptData receiptType hasReceipt")

    if (!order?.hasReceipt || !order.receiptData) {
        return res.status(404).json({ success: false, message: "No receipt uploaded" })
    }

    res.set({
        "Content-Type": order.receiptType || "image/jpeg",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=300",
    })

    return res.status(200).send(order.receiptData)
}
