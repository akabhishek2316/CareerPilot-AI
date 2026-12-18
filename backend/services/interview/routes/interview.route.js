import express from "express"
import { endInterview, getAllInterviews, getinterview, startInterview, submitAnswer } from "../controllers/interview.controller.js"

const interviewRouter = express.Router()

interviewRouter.post("/start", startInterview)
interviewRouter.post("/answer", submitAnswer)
interviewRouter.post("/end", endInterview)
// NOTE: "/history" must stay above "/:id"
interviewRouter.get("/history", getAllInterviews)
interviewRouter.get("/:id", getinterview)

export default interviewRouter;