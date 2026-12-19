import mongoose from "mongoose"

export const CONTACT_TOPICS = [
    "payment",
    "coins",
    "technical",
    "account",
    "feedback",
    "other",
]

const contactSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        name: { type: String, required: true, trim: true, maxlength: 80 },
        email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
        phone: { type: String, trim: true, maxlength: 20, default: "" },
        topic: { type: String, enum: CONTACT_TOPICS, default: "other" },
        orderCode: { type: String, trim: true, maxlength: 40, default: "" },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
        status: { type: String, enum: ["new", "resolved"], default: "new", index: true },
    },
    { timestamps: true }
)

export default mongoose.model("Contact", contactSchema)
