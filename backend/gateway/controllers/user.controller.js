import { safeMessage } from "../utils/safeError.js"
export const getCurrentUser = async (req,res) =>{
    try {
        return res.status(200).json({success: true, user: req.user})
    } catch (error) {
        return res.status(500).json({success: false, message: safeMessage(error)})
    }
}