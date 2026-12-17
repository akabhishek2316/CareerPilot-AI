import mongoose from "mongoose"

const orderSchema = new mongoose.Schema({
    orderCode: {
        type: String,
        required: true,
        unique: true,
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
    },

    userName: String,
    userEmail: String,

    planId: { type: String, required: true },
    planName: { type: String, required: true },
    coins: { type: Number, required: true },

    // plan price (e.g. 19900) and the exact amount the user must pay
    // (price + 1..99 paise) - this unique amount identifies the order
    baseAmountPaise: { type: Number, required: true },
    amountPaise: { type: Number, required: true },

    status: {
        type: String,
        enum: ["pending_payment", "submitted", "paid", "rejected", "expired"],
        default: "pending_payment",
        index: true,
    },

    // true while the unique paise amount is reserved for this order
    active: { type: Boolean, default: true },

    utr: { type: String, default: null },
    submittedAt: Date,
    expiresAt: { type: Date, required: true },

    // payment screenshot uploaded by the user (kept out of normal queries)
    hasReceipt: { type: Boolean, default: false },
    receiptType: String,
    receiptData: { type: Buffer, select: false },

    reviewedBy: String,
    reviewedAt: Date,
    reviewNote: String,
}, { timestamps: true })

// two live orders can never share the same exact amount
orderSchema.index(
    { amountPaise: 1 },
    { unique: true, partialFilterExpression: { active: true } }
)

// one UTR can be used for one order only
orderSchema.index(
    { utr: 1 },
    { unique: true, partialFilterExpression: { utr: { $type: "string" } } }
)

const Order = mongoose.model("order", orderSchema)

export default Order
