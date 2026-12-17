import express from "express";
import dotenv from "dotenv"
import { connectDB } from "./config/db.js";




dotenv.config()

const app = express()

app.use(express.json())


const PORT = process.env.PORT || 6004

app.get("/", (req,res)=>{
    res.send("hello from roadmap services")
})




app.listen(PORT, () => {
    console.log(`roadmap server is running on port ${PORT}`)
    connectDB()
    
})