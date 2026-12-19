import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import {
    FiX,
    FiCopy,
    FiCheck,
    FiClock,
    FiSmartphone,
    FiUploadCloud,
    FiShield
} from "react-icons/fi";

import {
    createOrder,
    submitUtr
} from "../../../apis/billing.api.js";

const MAX_RECEIPT_BYTES = 2 * 1024 * 1024;

const formatCountdown = ms => {
    const total = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
};

// shrink phone screenshots so the upload is small and fast
const compressImage = file =>
    new Promise(resolve => {
        const url = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            const max = 1280;
            const scale = Math.min(1, max / Math.max(img.width, img.height));
            const canvas = document.createElement("canvas");

            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

            canvas.toBlob(
                blob => {
                    URL.revokeObjectURL(url);
                    resolve(
                        blob
                            ? new File([blob], "receipt.jpg", { type: "image/jpeg" })
                            : file
                    );
                },
                "image/jpeg",
                0.8
            );
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve(file);
        };

        img.src = url;
    });

// UTR input + receipt upload + submit button (used on the pay screen and the "expired" screen)
const ProofForm = ({ onSubmit, submitting, error, setError, buttonLabel }) => {
    const [utr, setUtr] = useState("");
    const [receipt, setReceipt] = useState(null);
    const [preview, setPreview] = useState("");
    const inputRef = useRef(null);

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleFile = async e => {
        const picked = e.target.files?.[0];
        e.target.value = "";
        if (!picked) return;

        if (!picked.type.startsWith("image/")) {
            setError("Receipt must be an image (screenshot / photo).");
            return;
        }

        const file = await compressImage(picked);

        if (file.size > MAX_RECEIPT_BYTES) {
            setError("Receipt image is too large. Please upload a smaller screenshot.");
            return;
        }

        setError("");
        setReceipt(file);
        setPreview(URL.createObjectURL(file));
    };

    const ready = utr.length === 12 && receipt;

    return (
        <div>
            <label className="text-[11px] text-white/50">
                1. UTR / UPI Ref No. (12 digits)
            </label>
            <input
                value={utr}
                onChange={e =>
                    setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))
                }
                inputMode="numeric"
                placeholder="123456789012"
                className="mt-1.5 w-full h-11 rounded-xl bg-white/5 border border-white/10 px-4 text-sm outline-none focus:border-white/40 tracking-widest"
            />

            <label className="text-[11px] text-white/50 mt-4 block">
                2. Upload payment receipt (screenshot)
            </label>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
            />

            {!receipt ? (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-1.5 w-full rounded-xl border border-dashed border-white/20 hover:border-white/40 bg-white/[0.03] py-5 flex flex-col items-center gap-2 text-white/60"
                >
                    <FiUploadCloud size={22} />
                    <span className="text-xs">Tap to upload screenshot</span>
                    <span className="text-[10px] text-white/35">
                        JPG / PNG, shows amount, UTR and "Paid" status
                    </span>
                </button>
            ) : (
                <div className="mt-1.5 flex items-center gap-3 bg-white/5 rounded-xl p-3">
                    <img
                        src={preview}
                        alt="Receipt preview"
                        className="w-14 h-14 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">
                            Receipt attached
                        </p>
                        <p className="text-[10px] text-white/40">
                            {(receipt.size / 1024).toFixed(0)} KB
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setReceipt(null);
                            setPreview("");
                        }}
                        className="text-xs text-white/50 underline"
                    >
                        Change
                    </button>
                </div>
            )}

            {error && <p className="text-xs text-red-400 mt-3">{error}</p>}

            <button
                onClick={() => onSubmit(utr, receipt)}
                disabled={submitting || !ready}
                className="mt-4 w-full h-11 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold disabled:opacity-40"
            >
                {submitting ? "Submitting..." : buttonLabel}
            </button>

            <p className="flex items-start gap-2 text-[11px] text-white/40 mt-4 leading-4">
                <FiShield className="shrink-0 mt-0.5 text-green-400" />
                Every payment is verified by our team: we match your UTR, amount and receipt with our bank statement before adding coins.
            </p>
        </div>
    );
};

const PaymentModal = ({ plan, onClose, onSubmitted }) => {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [copied, setCopied] = useState("");
    const [now, setNow] = useState(Date.now());

    // 1. create (or resume) the order
    useEffect(() => {
        let cancelled = false;

        const start = async () => {
            try {
                const data = await createOrder(plan.id);
                if (!cancelled) setOrder(data.order);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to start payment."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        start();

        return () => {
            cancelled = true;
        };
    }, [plan.id]);

    // countdown tick
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    const copy = async (text, key) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(key);
            setTimeout(() => setCopied(""), 1500);
        } catch { /* ignore */ }
    };

    const handleSubmit = async (utr, receipt) => {
        setError("");

        if (!/^\d{12}$/.test(utr)) {
            setError("Enter the 12 digit UTR / transaction ID from your UPI app.");
            return;
        }

        if (!receipt) {
            setError("Please upload your payment receipt.");
            return;
        }

        try {
            setSubmitting(true);
            const data = await submitUtr(order._id, utr, receipt);
            setOrder(prev => ({ ...prev, ...data.order }));
            onSubmitted?.(data.order);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to submit payment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const remaining = order?.expiresAt
        ? new Date(order.expiresAt).getTime() - now
        : 0;
    const expired = order?.status === "pending_payment" && remaining <= 0;

    // same payment details, opened directly in a specific UPI app
    const upiQuery = order?.upi?.link?.split("?")[1] || "";
    const upiApps = [
        { name: "Google Pay", href: `tez://upi/pay?${upiQuery}` },
        { name: "PhonePe", href: `phonepe://pay?${upiQuery}` },
        { name: "Paytm", href: `paytmmp://pay?${upiQuery}` }
    ];

    return (
        <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3"
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={e => e.stopPropagation()}
                className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#0F0F12] text-white rounded-2xl border border-white/10 shadow-2xl"
            >
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                    <div>
                        <p className="text-sm font-semibold">
                            Pay for {plan.name} plan
                        </p>
                        <p className="text-[11px] text-white/45">
                            {plan.coins} Interview Coins
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10"
                    >
                        <FiX />
                    </button>
                </div>

                <div className="p-5">
                    {loading && (
                        <p className="text-sm text-white/50 text-center py-10">
                            Preparing your payment...
                        </p>
                    )}

                    {!loading && !order && (
                        <p className="text-sm text-red-400 text-center py-8">
                            {error || "Something went wrong."}
                        </p>
                    )}

                    {/* ---- STEP 1: pay ---- */}
                    {order?.status === "pending_payment" && !expired && (
                        <>
                            {/* amount breakdown */}
                            <div className="bg-white/5 rounded-xl p-4">
                                <div className="flex justify-between text-xs text-white/60">
                                    <span>{order.planName} plan</span>
                                    <span>₹{order.baseAmount}</span>
                                </div>
                                <div className="flex justify-between text-xs text-white/60 mt-2">
                                    <span>Verification charge</span>
                                    <span>₹{order.verificationCharge}</span>
                                </div>
                                <div className="border-t border-white/10 mt-3 pt-3 flex justify-between items-end">
                                    <span className="text-xs text-white/60">
                                        Total to pay
                                    </span>
                                    <span className="text-3xl font-extrabold">
                                        ₹{order.amount}
                                    </span>
                                </div>
                                <p className="text-[10px] text-white/40 mt-3 leading-4">
                                    The small verification charge (₹{order.verificationCharge}) is added so we can match your payment to your account. Please pay the exact total.
                                </p>
                            </div>

                            <a
                                href="/contact"
                                target="_blank"
                                rel="noreferrer"
                                className="block text-center text-xs text-slate-500 underline mt-3"
                            >
                                Payment issue? Contact us
                            </a>

                            {/* pay from phone (for people who can't scan) */}
                            <p className="text-xs font-semibold mt-5">
                                Pay with your UPI app
                            </p>

                            <a
                                href={order.upi.link}
                                className="mt-2 w-full h-11 rounded-xl bg-purple-600 hover:bg-purple-500 flex items-center justify-center gap-2 text-sm font-semibold"
                            >
                                <FiSmartphone /> Open UPI app & pay ₹{order.amount}
                            </a>

                            <div className="grid grid-cols-3 gap-2 mt-2">
                                {upiApps.map(app => (
                                    <a
                                        key={app.name}
                                        href={app.href}
                                        className="h-9 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium flex items-center justify-center"
                                    >
                                        {app.name}
                                    </a>
                                ))}
                            </div>
                            <p className="text-[10px] text-white/35 mt-2">
                                These buttons work on your phone. On a computer, scan the QR below or pay to the UPI ID manually.
                            </p>

                            {/* QR */}
                            <div className="mt-5 flex justify-center">
                                <div className="bg-white p-3 rounded-xl">
                                    <QRCodeSVG
                                        value={order.upi.link}
                                        size={168}
                                        level="M"
                                    />
                                </div>
                            </div>
                            <p className="text-[11px] text-white/40 text-center mt-2">
                                Scan with any UPI app (GPay, PhonePe, Paytm...)
                            </p>

                            {/* manual */}
                            <p className="text-xs font-semibold mt-5">
                                Or pay manually
                            </p>
                            <p className="text-[10px] text-white/40 mt-1">
                                Open any UPI app → Pay to UPI ID → enter the UPI ID and amount below.
                            </p>

                            <div className="mt-3 space-y-2">
                                {[
                                    ["UPI ID", order.upi.id, "upi"],
                                    ["Amount", order.amount, "amount"],
                                    ["Note (optional)", `CrackInterview ${order.orderCode}`, "note"]
                                ].map(([label, value, key]) => (
                                    <div
                                        key={key}
                                        className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-2.5"
                                    >
                                        <div>
                                            <p className="text-[10px] text-white/40">
                                                {label}
                                            </p>
                                            <p className="text-sm font-medium">
                                                {value}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => copy(String(value), key)}
                                            className="text-white/50 hover:text-white p-2"
                                        >
                                            {copied === key ? <FiCheck /> : <FiCopy />}
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <p className="flex items-center justify-center gap-1.5 text-[11px] text-white/45 mt-4">
                                <FiClock /> Order valid for {formatCountdown(remaining)}
                            </p>

                            {/* proof */}
                            <div className="mt-5 border-t border-white/10 pt-5">
                                <p className="text-sm font-semibold">
                                    After paying, confirm your payment
                                </p>
                                <div className="mt-3">
                                    <ProofForm
                                        onSubmit={handleSubmit}
                                        submitting={submitting}
                                        error={error}
                                        setError={setError}
                                        buttonLabel="Submit for verification"
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* ---- expired ---- */}
                    {expired && (
                        <div className="py-2">
                            <p className="text-sm font-semibold text-center">
                                This payment session expired
                            </p>
                            <p className="text-xs text-white/45 mt-2 mb-4 text-center">
                                Already paid? Submit your UTR and receipt and we will still verify it.
                            </p>

                            <ProofForm
                                onSubmit={handleSubmit}
                                submitting={submitting}
                                error={error}
                                setError={setError}
                                buttonLabel="Submit for verification"
                            />

                            <button
                                onClick={onClose}
                                className="mt-4 w-full text-xs text-white/50 underline"
                            >
                                Close and start a new payment
                            </button>
                        </div>
                    )}

                    {/* ---- STEP 2: submitted ---- */}
                    {order?.status === "submitted" && (
                        <div className="text-center py-6">
                            <div className="w-14 h-14 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center mx-auto mb-4 text-3xl">
                                <FiCheck />
                            </div>

                            <p className="text-base font-semibold">
                                Payment submitted successfully!
                            </p>

                            <p className="text-xs text-white/60 mt-3 leading-5">
                                Thank you! Our team will now verify your payment of{" "}
                                <b>₹{order.amount}</b> (UTR <b>{order.utr}</b>).
                                <br />
                                Your <b>{order.coins} Interview Coins</b> will be added to your account as soon as it is approved.
                            </p>

                            <div className="mt-4 bg-white/5 rounded-xl p-3 text-[11px] text-white/50 leading-4">
                                You do not need to wait here. Track the status anytime under
                                <b> “Your payments”</b> on this page.
                            </div>

                            <button
                                onClick={onClose}
                                className="mt-5 px-6 h-10 rounded-xl bg-white text-black text-xs font-semibold"
                            >
                                Okay, got it
                            </button>
                        </div>
                    )}

                    {/* ---- result ---- */}
                    {order?.status === "paid" && (
                        <div className="text-center py-8">
                            <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center mx-auto mb-4 text-2xl">
                                <FiCheck />
                            </div>
                            <p className="text-sm font-semibold">
                                Payment successful!
                            </p>
                            <p className="text-xs text-white/50 mt-2">
                                {order.coins} Interview Coins added to your account.
                            </p>
                            <button
                                onClick={onClose}
                                className="mt-5 px-5 h-10 rounded-xl bg-white text-black text-xs font-semibold"
                            >
                                Done
                            </button>
                        </div>
                    )}

                    {order?.status === "rejected" && (
                        <div className="text-center py-8">
                            <p className="text-sm font-semibold text-red-400">
                                Payment could not be verified
                            </p>
                            <p className="text-xs text-white/50 mt-2">
                                {order.reviewNote || "We did not receive this payment."} If you were charged, contact support with UTR {order.utr}.
                            </p>
                            <button
                                onClick={onClose}
                                className="mt-5 px-5 h-10 rounded-xl bg-white/10 text-xs font-semibold"
                            >
                                Close
                            </button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default PaymentModal;
