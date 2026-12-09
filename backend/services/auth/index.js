import express from "express";
import dotenv from "dotenv"
import { connectDB } from "./configs/db.js";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";
dotenv.config()

const app = express()

app.use(express.json())
app.use(cookieParser())

const PORT = process.env.PORT || 6001

app.get("/", (req,res)=>{
    res.send("hello from auth services")
})

app.use("/", authRouter)


app.listen(PORT, () => {
    console.log(`auth server is running on port ${PORT}`)
    connectDB()
})