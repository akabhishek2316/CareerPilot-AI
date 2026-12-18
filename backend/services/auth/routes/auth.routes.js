import express from "express"
import { GoogleAuth, logOut, useCoin } from "../controllers/auth.controller.js"
import billingRouter from "./billing.routes.js"
import { getPublicPlans } from "../controllers/billing.controller.js"

const authRouter = express.Router()

authRouter.post("/login", GoogleAuth)
authRouter.post("/logout", logOut)
authRouter.post("/use-coins", useCoin)
// public: landing page pricing (no login needed)
authRouter.get("/public-plans", getPublicPlans)
authRouter.use("/billing", billingRouter)

export default authRouter