import api from "../src/utils/axios.js"

export const getResume = async () => {
    try {
        const response = await api.get('/api/resume/get-resume')
        console.log(response.data)
        return response.data
    } catch (error) {
        console.error("Get Resume Error:", error)
        return null
    }
}