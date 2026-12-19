import redis from "../../../shared/redis/redis.js"
import { safeMessage } from "./safeError.js"

export const SESSION_TTL = 7 * 24 * 60 * 60 // seconds

// Reads the logged-in user's session (cookie -> redis)
export const requireSession = async (req, res, next) => {
    try {
        const sessionId = req.cookies?.session

        if (!sessionId) {
            return res.status(401).json({ success: false, message: "Unauthorized" })
        }

        const raw = await redis.get(`session:${sessionId}`)

        if (!raw) {
            return res.status(401).json({ success: false, message: "Session expired" })
        }

        req.sessionId = sessionId
        req.session = JSON.parse(raw)

        next()
    } catch (error) {
        return res.status(500).json({ success: false, message: safeMessage(error) })
    }
}

// Admins are listed in ADMIN_EMAILS=a@gmail.com,b@gmail.com
export const requireAdmin = (req, res, next) => {
    const admins = (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean)

    const email = (req.session?.email || "").toLowerCase()

    if (!email || !admins.includes(email)) {
        return res.status(403).json({ success: false, message: "Admin access only" })
    }

    next()
}

export const saveSession = (sessionId, user) =>
    redis.set(
        `session:${sessionId}`,
        JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            interviewCoin: user.interviewCoin,
        }),
        "EX",
        SESSION_TTL
    )
