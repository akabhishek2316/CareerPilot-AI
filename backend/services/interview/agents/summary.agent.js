import llm from "../config/llm.js";
import summaryPrompt from "../prompts/summaryPrompt.js";

export const summaryAgent = async (data) =>{

    let response;

    try {
        const prompt = summaryPrompt(data)

        response = await llm.invoke(prompt)

        const cleared = response.content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

        return JSON.parse(cleared)


    } catch (error) {
        console.log("summary agent parse error")
        console.log(response?.content)

        throw new Error ("failed to generate summary")
    }

}