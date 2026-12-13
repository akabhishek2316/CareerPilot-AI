import express from "express"
import { GoogleAuth, logOut, useCoin } from "../controllers/auth.controller.js"

const authRouter = express.Router()

authRouter.post("/login", GoogleAuth)
authRouter.post("/logout", logOut)
authRouter.post("/use-coins", useCoin)

export default authRouter