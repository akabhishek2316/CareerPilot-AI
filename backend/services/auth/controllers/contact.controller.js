import redis from "../../../shared/redis/redis.js"
import Contact, { CONTACT_TOPICS } from "../models/contact.model.js"
import { safeMessage } from "../utils/safeError.js"

// ---- simple in-memory spam limits (per e-mail and overall) ----
const WINDOW_MS = 60 * 60 * 1000
const PER_EMAIL_LIMIT = 5
const GLOBAL_LIMIT = 200
const hits = new Map()
let globalHits = []

const tooMany = (email) => {
    const now = Date.now()
    globalHits = globalHits.filter((t) => now - t < WINDOW_MS)
    const mine = (hits.get(email) || []).filter((t) => now - t < WINDOW_MS)

    if (globalHits.length >= GLOBAL_LIMIT || mine.length >= PER_EMAIL_LIMIT) {
        hits.set(email, mine)
        return true
    }

    mine.push(now)
    hits.set(email, mine)
    globalHits.push(now)
    return false
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// If the visitor is logged in, link the message to their account
const getLoggedInUserId = async (req) => {
    try {
        const sessionId = req.cookies?.session
        if (!sessionId) return null
        const raw = await redis.get(`session:${sessionId}`)
        return raw ? JSON.parse(raw).userId || null : null
    } catch {
        return null
    }
}

// GET /api/auth/support-info  (public) - only shows what is set in .env
export const getSupportInfo = (req, res) => {
    const info = {
        email: process.env.SUPPORT_EMAIL || "",
        phone: process.env.SUPPORT_PHONE || "",
        whatsapp: (process.env.SUPPORT_WHATSAPP || "").replace(/\D/g, ""),
        hours: process.env.SUPPORT_HOURS || "",
    }

    return res.json({ success: true, support: info, topics: CONTACT_TOPICS })
}

// POST /api/auth/contact  (public)
export const createContact = async (req, res) => {
    try {
        const body = req.body || {}

        // honeypot: real users never fill this hidden field
        if (body.website) return res.json({ success: true })

        const name = String(body.name || "").trim()
        const email = String(body.email || "").trim().toLowerCase()
        const phone = String(body.phone || "").trim()
        const topic = CONTACT_TOPICS.includes(body.topic) ? body.topic : "other"
        const orderCode = String(body.orderCode || "").trim().slice(0, 40)
        const message = String(body.message || "").trim()

        if (name.length < 2 || name.length > 80)
            return res.status(400).json({ success: false, message: "Please enter your name." })
        if (!EMAIL_RE.test(email) || email.length > 120)
            return res.status(400).json({ success: false, message: "Please enter a valid e-mail address." })
        if (phone && !/^[+\d][\d\s-]{6,18}$/.test(phone))
            return res.status(400).json({ success: false, message: "Please enter a valid phone number or leave it empty." })
        if (message.length < 10)
            return res.status(400).json({ success: false, message: "Message should be at least 10 characters." })
        if (message.length > 2000)
            return res.status(400).json({ success: false, message: "Message is too long (max 2000 characters)." })

        if (tooMany(email))
            return res.status(429).json({
                success: false,
                message: "Too many messages. Please try again after some time.",
            })

        const userId = await getLoggedInUserId(req)

        await Contact.create({ userId, name, email, phone, topic, orderCode, message })

        return res.status(201).json({
            success: true,
            message: "Thanks! Your message has been sent. We will reply to your e-mail.",
        })
    } catch (error) {
        console.error("Contact error:", error)
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}

// ---------------- admin ----------------

// GET /api/auth/billing/admin/contacts?status=new|resolved
export const adminListContacts = async (req, res) => {
    try {
        const filter = ["new", "resolved"].includes(req.query.status)
            ? { status: req.query.status }
            : {}

        const contacts = await Contact.find(filter).sort({ createdAt: -1 }).limit(200).lean()
        const newCount = await Contact.countDocuments({ status: "new" })

        return res.json({ success: true, contacts, newCount })
    } catch (error) {
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}

// POST /api/auth/billing/admin/contacts/:id/status   body: { status }
export const adminSetContactStatus = async (req, res) => {
    try {
        const status = req.body?.status
        if (!["new", "resolved"].includes(status))
            return res.status(400).json({ success: false, message: "Invalid status." })

        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).lean()

        if (!contact)
            return res.status(404).json({ success: false, message: "Message not found." })

        return res.json({ success: true, contact })
    } catch (error) {
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}
