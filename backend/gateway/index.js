import express from "express";
import dotenv from "dotenv"
import proxy from "express-http-proxy";
import cors from 'cors'
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { isAuth } from "./middleware/isAuth.js";
import { getCurrentUser } from "./controllers/user.controller.js";
import { proxyWithHeaders } from "./utils/proxyWithHeaders.js";
dotenv.config()

const app = express()

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
}))

app.use(morgan("dev"))
app.use(cookieParser())

const PORT = process.env.PORT || 6000

app.get("/", (req, res) => {
    res.send("hello from gateway")
})

// Billing (UPI payments + receipt image upload) - login zaroori, multipart ke liye parseReqBody: false
app.use(
    "/api/auth/billing",
    isAuth,
    proxyWithHeaders(process.env.AUTH_SERVICE_URL, {
        parseReqBody: false,
        // mount path is stripped by express -> add it back for the auth service
        proxyReqPathResolver: (req) => "/billing" + req.url,
    })
)

// Auth service (login / logout) - public
// NOTE: express.json() yahan global nahi lagaya, warna proxy ko body dobara bhejni padti hai
app.use("/api/auth", proxy(process.env.AUTH_SERVICE_URL))

// Resume service - login zaroori (isAuth) + file upload ke liye parseReqBody: false
app.use(
    "/api/resume",
    isAuth,
    proxyWithHeaders(process.env.RESUME_SERVICE_URL, { parseReqBody: false })
)
app.use(
    "/api/interview",
    isAuth,
    proxyWithHeaders(process.env.INTERVIEW_SERVICE_URL, { parseReqBody: false })
)

app.use(
    "/api/roadmap",
    isAuth,
    proxyWithHeaders(process.env.ROADMAP_SERVICE_URL, { parseReqBody: false })
)

app.get("/api/me", isAuth, getCurrentUser)


app.listen(PORT, () => {
    console.log(`gateway server is running on port ${PORT}`)
})
