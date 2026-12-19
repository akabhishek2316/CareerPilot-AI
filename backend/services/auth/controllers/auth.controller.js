import { app } from "../configs/firebase.js";
import { getAuth } from "firebase-admin/auth";
import crypto from 'crypto'
import User from "../models/user.model.js"
import redis from "../../../shared/redis/redis.js";
import { safeMessage } from "../utils/safeError.js"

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

        return res.status(500).json({ success: false, message: safeMessage(error) })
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
            message: safeMessage(error),
        })
    }
}



export const useCoin = async (req, res) => {
    try {
        const sessionId = req.cookies?.session;

        if (!sessionId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const session = await redis.get(`session:${sessionId}`);

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session expired"
            });
        }

        const sessionData = JSON.parse(session);

        const { coins, action } = req.body;

        if (!Number.isInteger(coins) || coins <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid coins amount is required"
            });
        }

        const user = await User.findById(sessionData.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.interviewCoin < coins) {
            return res.status(403).json({
                success: false,
                message: "Not enough interview coins"
            });
        }

        user.interviewCoin -= coins;

        await user.save();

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
        );

        return res.status(200).json({
            success: true,
            message: "Interview coins updated successfully",
            action,
            interviewCoin: user.interviewCoin
        });

    } catch (error) {
        console.error("Use Coin Error:", error);

        return res.status(500).json({
            success: false,
            message: safeMessage(error)
        });
    }
};

