import "dotenv/config";
import { ChatGroq } from "@langchain/groq"

// llama-3.3-70b-versatile ab Groq par Enterprise-only hai (normal key ko access nahi).
// Model ko .env me GROQ_MODEL se badal sakte ho, default: openai/gpt-oss-120b
const llm = new ChatGroq({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    temperature: 0.2,
    maxRetries: 2,
})

export default llm
