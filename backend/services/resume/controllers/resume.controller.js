// pdf -----> pdf storage ----> text ----> llm ----> agent -----> prompt -----> data ----> save mongoDb --->redis ----> resume data (score, missing skill, etc)

import redis from "../../../shared/redis/redis.js"
import { resumeAgent } from "../agents/resume.agent.js"
import extractText from "../config/pdf.js"
import Resume from "../models/resume.mode.js"

import fs from 'fs'
import { safeMessage } from "../utils/safeError.js"

// LLM kabhi kabhi ```json ... ``` laga deta hai, usse safe parse karo
const parseAIJson = (raw) => {
    const text = String(raw)
    const start = text.indexOf("{")
    const end = text.lastIndexOf("}")

    if (start === -1 || end === -1) {
        throw new Error("AI did not return valid JSON")
    }

    return JSON.parse(text.slice(start, end + 1))
}


// AI kabhi kabhi list ke items string ki jagah object deta hai (jaise {title, description}).
// Schema [String] leta hai, isliye sab kuch string me convert karte hain.
const toStr = (item) => {
    if (item == null) return ""
    if (typeof item === "string") return item
    if (typeof item === "object") {
        return Object.values(item)
            .filter((v) => v != null && v !== "")
            .map((v) => (typeof v === "object" ? JSON.stringify(v) : String(v)))
            .join(" - ")
    }
    return String(item)
}

const LIST_FIELDS = [
    "skills", "projects", "education", "experience",
    "strengths", "weaknesses", "missingSkills", "recommendations",
]

const normalizeResumeData = (data) => {
    const out = { ...data }

    for (const key of LIST_FIELDS) {
        const val = out[key]
        out[key] = Array.isArray(val) ? val.map(toStr).filter(Boolean) : val ? [toStr(val)] : []
    }

    for (const key of ["name", "email", "phone", "summary", "suggestedRole"]) {
        out[key] = toStr(out[key])
    }

    const score = Number(out.score)
    out.score = Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0

    return out
}

const removeFile = async (filePath) => {
    if (!filePath) return
    try {
        await fs.promises.unlink(filePath)
    } catch {
        // file pehle hi delete ho chuki ho to ignore
    }
}

export const uploadResume = async (req, res) => {
    const file = req.file

    try {
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Resume PDF is required"
            })
        }

        const userId = req.headers['x-user-id']

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "userId is required"
            })
        }

        const resumeText = await extractText(file.path)

        if (!resumeText?.trim()) {
            return res.status(422).json({
                success: false,
                message: "Could not extract text from the PDF (it may be a scanned or image-based PDF)"
            })
        }

        const aiResponse = await resumeAgent(resumeText)
        const resumeData = normalizeResumeData(parseAIJson(aiResponse))

        // upsert: ek user ka ek hi resume (userId unique hai)
        const resume = await Resume.findOneAndUpdate(
            { userId },
            { ...resumeData, userId, extractedText: resumeText },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        )

        await redis.set(`resume:${userId}`, JSON.stringify(resume))

        return res.status(200).json({
            success: true,
            message: "resume analyzed successfully",
            data: resume
        })

    } catch (error) {

        console.log(error)

        return res.status(500).json({
            success: false,
            message: safeMessage(error),
        })

    } finally {
        await removeFile(file?.path)
    }
}


export const getResume = async (req, res) => {

    try {
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(400).json({ success: false, message: "userId is required" })
        }

        const cache = await redis.get(`resume:${userId}`)

        if (cache) {
            return res.status(200).json({
                success: true,
                source: "redis",
                data: JSON.parse(cache)
            })
        }

        const resume = await Resume.findOne({ userId })

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "resume not found"
            })
        }

        await redis.set(`resume:${userId}`, JSON.stringify(resume))

        return res.status(200).json({
            success: true,
            source: "mongoDb",
            data: resume
        })

    } catch (error) {

        console.log(error)

        return res.status(500).json({
            success: false,
            message: safeMessage(error)
        })

    }

}
