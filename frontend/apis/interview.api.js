
import api from "../src/utils/axios";

// Start interview
export const startInterview = async (data) => {
    try {
        const response = await api.post("/api/interview/start", {
            ...data,
            type: data.type?.toLowerCase()
        });

        return response.data;
    } catch (error) {
        console.error(
            "Start Interview Error:",
            error.response?.data || error.message
        );
        throw error;
    }
};

// Get complete interview
export const getInterview = async (interviewId) => {
    try {
        const response = await api.get(
            `/api/interview/${interviewId}`
        );

        return response.data;
    } catch (error) {
        console.error(
            "Get Interview Error:",
            error.response?.data || error.message
        );
        throw error;
    }
};

// Submit answer
export const submitInterviewAnswer = async ({
    interviewId,
    answer
}) => {
    try {
        const response = await api.post(
            "/api/interview/answer",
            {
                interviewId,
                answer
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Submit Answer Error:",
            error.response?.data || error.message
        );
        throw error;
    }
};


// All interviews of the logged-in user (dashboard)
export const getAllInterviews = async () => {
    try {
        const response = await api.get("/api/interview/history");

        return response.data;
    } catch (error) {
        console.error(
            "Get All Interviews Error:",
            error.response?.data || error.message
        );
        throw error;
    }
};


// End the interview early -> returns the completed interview (report)
export const endInterviewApi = async (interviewId) => {
    try {
        const response = await api.post("/api/interview/end", { interviewId });

        return response.data;
    } catch (error) {
        console.error(
            "End Interview Error:",
            error.response?.data || error.message
        );
        throw error;
    }
};
