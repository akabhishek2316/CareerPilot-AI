import express from "express";
import dotenv from "dotenv"
import { connectDB } from "./config/db.js";
import resumeRouter from "./routes/resume.router.js";

dotenv.config()

const app = express()

app.use(express.json())


const PORT = process.env.PORT || 6002

app.get("/", (req,res)=>{
    res.send("hello from resume services")
})

app.use("/", resumeRouter)

// multer / baaki errors ko JSON me bhejo (warna HTML error page jata hai)
app.use((err, req, res, next) => {
    const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400
    const message = err.code === "LIMIT_FILE_SIZE" ? "File 10MB se badi hai" : err.message
    return res.status(status).json({ success: false, message })
})



app.listen(PORT, () => {
    console.log(`resume server is running on port ${PORT}`)
    connectDB()
})