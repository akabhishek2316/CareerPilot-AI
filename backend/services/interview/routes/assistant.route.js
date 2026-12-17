import express from "express"
import { chatAssistant } from "../controllers/assistant.controller.js"

const assistantRouter = express.Router()

assistantRouter.post("/chat", chatAssistant)

export default assistantRouter
