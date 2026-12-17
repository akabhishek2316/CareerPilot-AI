import api from "../src/utils/axios.js";

// messages: [{ role: "user" | "assistant", content: string }]
export const sendAssistantMessage = async ({ messages, page }) => {
    const response = await api.post("/api/interview/assistant/chat", {
        messages,
        page
    });

    return response.data;
};
