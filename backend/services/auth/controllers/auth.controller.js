import { app } from "../configs/firebase.js";
import { getAuth } from "firebase-admin/auth";
import crypto from 'crypto'
import User from "../models/user.model.js"
import redis from "../../../shared/redis/redis.js";

const SESSION_TTL = 7 * 24 * 60 * 60 // seconds

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
}

export const GoogleAuth = async (req, res) => {

    try {

        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ success: false, message: "Token is required" })
        }

        const decoded = await getAuth(app).verifyIdToken(token);

        let user = await User.findOne({ firebaseUid: decoded.uid })

        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name || decoded.email?.split("@")[0] || "User",
                email: decoded.email
            })
        }

        const sessionId = crypto.randomUUID()

        // FIX: key me space nahi (gateway `session:<id>` se padhta hai)
        // FIX: `user` ki jagah `userId` (proxyWithHeaders / resume service yahi use karte hain)
        await redis.set(
            `session:${sessionId}`,
            JSON.stringify({
                userId: user._id,
                name: user.name,
                email: user.email,
                interviewCoin: user.interviewCoin
            }),
            "EX",
            SESSION_TTL
        )

        res.cookie("session", sessionId, {
            ...cookieOptions,
            maxAge: SESSION_TTL * 1000
        })

        return res.status(200).json({
            success: true,
            user: {
                userId: user._id,
                name: user.name,
                email: user.email,
                interviewCoin: user.interviewCoin
            }
        })

    } catch (error) {
        console.error("google auth error:", error)

        return res.status(500).json({ success: false, message: error.message })
    }
}


export const logOut = async (req, res) => {
    try {

        const sessionId = req.cookies?.session

        if (sessionId) {
            await redis.del(`session:${sessionId}`)
        }

        res.clearCookie("session", cookieOptions)

        return res.status(200).json({
            success: true,
            message: "LogOut successfully"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}
