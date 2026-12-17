import express from "express";
import dotenv from "dotenv"
import { connectDB } from "./config/db.js";
import interviewRouter from "./routes/interview.route.js";
import assistantRouter from "./routes/assistant.route.js";



dotenv.config()

const app = express()

app.use(express.json())


const PORT = process.env.PORT || 6003

app.get("/", (req,res)=>{
    res.send("hello from interview services")
})


// AI chat assistant  ->  POST /api/interview/assistant/chat
app.use("/assistant", assistantRouter)

app.use("/", interviewRouter)



app.listen(PORT, () => {
    console.log(`interview server is running on port ${PORT}`)
    connectDB()
    
})