import express from "express"
import { GoogleAuth, logOut, useCoin } from "../controllers/auth.controller.js"
import billingRouter from "./billing.routes.js"
import { getPublicPlans } from "../controllers/billing.controller.js"
import { createContact, getSupportInfo } from "../controllers/contact.controller.js"

const authRouter = express.Router()

authRouter.post("/login", GoogleAuth)
authRouter.post("/logout", logOut)
authRouter.post("/use-coins", useCoin)
// public: landing page pricing (no login needed)
authRouter.get("/public-plans", getPublicPlans)
// public: contact page
authRouter.get("/support-info", getSupportInfo)
authRouter.post("/contact", createContact)
authRouter.use("/billing", billingRouter)

export default authRouter