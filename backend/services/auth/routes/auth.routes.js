import express from "express"
import { GoogleAuth, logOut, useCoin } from "../controllers/auth.controller.js"
import billingRouter from "./billing.routes.js"

const authRouter = express.Router()

authRouter.post("/login", GoogleAuth)
authRouter.post("/logout", logOut)
authRouter.post("/use-coins", useCoin)
authRouter.use("/billing", billingRouter)

export default authRouter