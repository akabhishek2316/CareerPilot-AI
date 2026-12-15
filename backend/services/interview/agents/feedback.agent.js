import llm from "../config/llm.js";
import feedbackPrompt from "../prompts/feedbackPrompt.js";

export const feedbackAgent = async (data) =>{

    let response;
    try {
        const prompt = feedbackPrompt(data)

        const response = await llm.invoke(prompt)

        const cleared = response.content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

        return JSON.parse(cleared)


    } catch (error) {
        console.log("feedback agent parse error")
        console.log(response?.content)

        throw new Error ("failed to generate feedback")
    }

}