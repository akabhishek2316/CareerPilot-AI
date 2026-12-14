import "dotenv/config";
import { ChatGroq } from "@langchain/groq"


const llm = new ChatGroq({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    temperature: 0.2,
    maxRetries: 2,
})

export default llm
