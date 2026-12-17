import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import llm from "../config/llm.js"
import assistantPrompt from "../prompts/assistantPrompt.js"

const MAX_MESSAGES = 12      // how much history is sent to the model
const MAX_CHARS = 2000       // max length of one message

// ---- simple per-user rate limit (in memory) ----
const RATE_LIMIT = 15
const WINDOW_MS = 60 * 1000
const hits = new Map()

const isRateLimited = (userId) => {
    const now = Date.now()
    const recent = (hits.get(userId) || []).filter((t) => now - t < WINDOW_MS)

    if (recent.length >= RATE_LIMIT) {
        hits.set(userId, recent)
        return true
    }

    recent.push(now)
    hits.set(userId, recent)
    return false
}

// forget users that have been quiet, so the map does not grow forever
setInterval(() => {
    const now = Date.now()
    for (const [userId, times] of hits) {
        if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(userId)
    }
}, 5 * 60 * 1000).unref()

// model output can be a string or a list of content parts
const toText = (content) => {
    if (typeof content === "string") return content
    if (Array.isArray(content)) {
        return content
            .map((part) => (typeof part === "string" ? part : part?.text || ""))
            .join("")
    }
    return ""
}

export const chatAssistant = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]

        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" })
        }

        if (isRateLimited(userId)) {
            return res.status(429).json({
                success: false,
                message: "You are sending messages too fast. Please wait a minute.",
            })
        }

        const { messages, page } = req.body || {}

        if (!Array.isArray(messages)) {
            return res.status(400).json({ success: false, message: "messages are required" })
        }

        const cleaned = messages
            .filter(
                (m) =>
                    m &&
                    (m.role === "user" || m.role === "assistant") &&
                    typeof m.content === "string" &&
                    m.content.trim()
            )
            .slice(-MAX_MESSAGES)
            .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))

        // conversation must start with and end with a user message
        while (cleaned.length && cleaned[0].role === "assistant") cleaned.shift()

        if (!cleaned.length || cleaned[cleaned.length - 1].role !== "user") {
            return res.status(400).json({ success: false, message: "Send a question first" })
        }

        const safePage = String(page || "app").replace(/[^a-z0-9 _-]/gi, "").slice(0, 40) || "app"

        const response = await llm.invoke([
            new SystemMessage(assistantPrompt({ page: safePage })),
            ...cleaned.map((m) =>
                m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
            ),
        ])

        const reply = toText(response.content).trim()

        if (!reply) {
            throw new Error("Empty reply from model")
        }

        return res.status(200).json({ success: true, reply })
    } catch (error) {
        console.error("assistant chat error:", error)

        return res.status(500).json({
            success: false,
            message: "The assistant is busy right now. Please try again.",
        })
    }
}
