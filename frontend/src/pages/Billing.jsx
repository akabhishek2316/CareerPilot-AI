import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCheck } from "react-icons/fi";

import PaymentModal from "../components/billing/PaymentModal.jsx";
import {
    getPlans,
    getWallet,
    getMyOrders
} from "../../apis/billing.api.js";

const statusStyle = {
    paid: "bg-green-100 text-green-700",
    submitted: "bg-amber-100 text-amber-700",
    pending_payment: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    expired: "bg-gray-100 text-gray-600"
};

const statusLabel = {
    paid: "Paid",
    submitted: "Verifying",
    pending_payment: "Awaiting payment",
    rejected: "Rejected",
    expired: "Expired"
};

const Billing = ({ user, setUser }) => {
    const navigate = useNavigate();

    const [plans, setPlans] = useState([]);
    const [currentPlan, setCurrentPlan] = useState("free");
    const [coins, setCoins] = useState(user?.interviewCoin ?? 0);
    const [upiConfigured, setUpiConfigured] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [notice, setNotice] = useState(null);
    const prevStatus = useRef({});

    const refresh = useCallback(async () => {
        try {
            const [planData, wallet, orderData] = await Promise.all([
                getPlans(),
                getWallet(),
                getMyOrders()
            ]);

            setPlans(planData.plans || []);
            setCurrentPlan(wallet.plan || planData.currentPlan || "free");
            setUpiConfigured(planData.upiConfigured);
            setCoins(wallet.interviewCoin);
            setIsAdmin(Boolean(wallet.isAdmin));
            setOrders(orderData.orders || []);

            // keep coins in sidebar / dashboard in sync
            setUser?.(prev =>
                prev ? { ...prev, interviewCoin: wallet.interviewCoin } : prev
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load plans."
            );
        } finally {
            setLoading(false);
        }
    }, [setUser]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    // tell the user when a submitted payment gets approved / rejected
    useEffect(() => {
        orders.forEach(order => {
            const before = prevStatus.current[order._id];

            if (before === "submitted" && order.status === "paid") {
                setNotice({
                    type: "success",
                    text: `Payment approved! ${order.coins} Interview Coins added to your account.`
                });
            }

            if (before === "submitted" && order.status === "rejected") {
                setNotice({
                    type: "error",
                    text: `Payment could not be verified. ${order.reviewNote || ""}`.trim()
                });
            }

            prevStatus.current[order._id] = order.status;
        });
    }, [orders]);

    // while a payment is being verified, keep checking in the background
    const hasPending = orders.some(o => o.status === "submitted");

    useEffect(() => {
        if (!hasPending) return;

        const timer = setInterval(refresh, 10000);
        return () => clearInterval(timer);
    }, [hasPending, refresh]);

    const closeModal = () => {
        setSelectedPlan(null);
        refresh();
    };

    return (
        <div className="min-h-screen bg-white text-[#0A0A0A]">

            {/* Header */}
            <header className="sticky top-0 z-20 border-b border-black/10 bg-white/80 backdrop-blur-xl">
                <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-3 px-3 sm:px-5">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-black/50 transition-colors hover:bg-black/5 hover:text-black"
                            title="Back to Dashboard"
                        >
                            <FiArrowLeft size={16} />
                        </button>

                        <div
                            onClick={() => navigate("/dashboard")}
                            className="flex cursor-pointer items-center gap-1.5"
                        >
                            <span className="text-sm font-extrabold text-[#0A0A0A] sm:text-base">
                                CrackInterview
                            </span>
                            <span className="hidden rounded bg-black/5 px-1.5 py-0.5 text-[10px] text-black/50 sm:block">
                                Interview Coins
                            </span>
                        </div>
                    </div>

                    {isAdmin && (
                        <button
                            onClick={() => navigate("/admin/payments")}
                            className="text-xs font-semibold px-3 h-8 rounded-lg border border-black/10 hover:bg-black/5"
                        >
                            Admin: Payments
                        </button>
                    )}
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-5 py-12">
                <h1 className="text-3xl md:text-4xl font-extrabold text-center">
                    Interview Coins
                </h1>
                <p className="text-sm text-black/50 text-center mt-3">
                    Use coins for Resume Scoring, Resume Builder, AI Interviews, and Roadmap Generation.
                </p>
                <p className="text-center mt-3 text-sm">
                    Your balance:{" "}
                    <b>🪙 {coins} coins</b>
                </p>

                {error && (
                    <p className="text-sm text-red-500 text-center mt-4">{error}</p>
                )}
                {!upiConfigured && !loading && (
                    <p className="text-xs text-amber-600 text-center mt-4">
                        Payments are not enabled yet.
                    </p>
                )}

                {/* status banners */}
                {notice && (
                    <div
                        className={`mt-8 max-w-xl mx-auto flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ${
                            notice.type === "success"
                                ? "bg-green-50 text-green-700 border border-green-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                    >
                        <span>{notice.text}</span>
                        <button
                            onClick={() => setNotice(null)}
                            className="text-xs font-semibold underline shrink-0"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {hasPending && (
                    <div className="mt-6 max-w-xl mx-auto rounded-xl px-4 py-3 text-sm bg-amber-50 text-amber-800 border border-amber-200">
                        Your payment is under verification. Your coins will be added automatically once it is approved. You can leave this page.
                    </div>
                )}

                {/* Plans */}
                <div className="flex flex-wrap justify-center gap-8 mt-12">
                    {plans.map(plan => {
                        const isFree = plan.pricePaise === 0;
                        const isCurrent = !isFree && currentPlan === plan.id;

                        return (
                            <div
                                key={plan.id}
                                className={`relative w-full max-w-[300px] rounded-2xl p-5 text-white bg-gradient-to-br from-[#222226] to-[#0A0A0B] ${
                                    plan.popular
                                        ? "shadow-[0_10px_50px_rgba(124,58,237,0.35)]"
                                        : "shadow-xl shadow-black/15"
                                }`}
                            >
                                {plan.popular && (
                                    <span className="absolute top-4 right-4 text-[10px] font-semibold bg-purple-600 rounded-full px-2.5 py-1">
                                        Popular
                                    </span>
                                )}

                                <p className="text-sm font-semibold">{plan.name}</p>

                                <p className="text-3xl font-extrabold mt-4">
                                    {isFree ? "Free" : plan.price}
                                    {!isFree && (
                                        <span className="text-[11px] text-white/45 font-medium ml-2">
                                            INR
                                        </span>
                                    )}
                                </p>

                                <div className="mt-5 bg-white/5 rounded-xl px-4 py-3 text-sm font-semibold">
                                    🪙 {plan.coins} Interview Coins
                                </div>

                                <ul className="mt-5 space-y-2.5">
                                    {plan.features.map(feature => (
                                        <li
                                            key={feature}
                                            className="flex items-center gap-2.5 text-xs text-white/75"
                                        >
                                            <FiCheck className="text-green-400" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                {isFree ? (
                                    <button
                                        disabled
                                        className="mt-6 w-full h-11 rounded-lg bg-[#3A3F50] text-white/50 text-sm font-semibold cursor-not-allowed"
                                    >
                                        Claimed Coins
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setSelectedPlan(plan)}
                                        disabled={!upiConfigured}
                                        className="mt-6 w-full h-11 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-semibold transition-colors disabled:opacity-50"
                                    >
                                        {isCurrent ? "Buy Again" : "Buy Now"}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Order history */}
                {orders.length > 0 && (
                    <div className="mt-16">
                        <h2 className="text-lg font-bold mb-4">
                            Your payments
                        </h2>

                        <div className="rounded-2xl border border-black/10 overflow-hidden">
                            {orders.map(order => (
                                <div
                                    key={order._id}
                                    className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 border-b border-black/5 last:border-b-0"
                                >
                                    <div className="flex-1 min-w-[160px]">
                                        <p className="text-sm font-semibold">
                                            {order.planName} · {order.coins} coins
                                        </p>
                                        <p className="text-xs text-black/40 mt-0.5">
                                            {new Date(order.createdAt).toLocaleString("en-IN")}
                                            {order.utr ? ` · UTR ${order.utr}` : ""}
                                        </p>
                                    </div>

                                    <p className="text-sm font-bold">₹{order.amount}</p>

                                    <span
                                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusStyle[order.status]}`}
                                    >
                                        {statusLabel[order.status]}
                                    </span>

                                    {order.status === "pending_payment" && (
                                        <button
                                            onClick={() =>
                                                setSelectedPlan(
                                                    plans.find(p => p.id === order.planId)
                                                )
                                            }
                                            className="text-xs font-semibold underline"
                                        >
                                            Continue
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {selectedPlan && (
                <PaymentModal
                    plan={selectedPlan}
                    onClose={closeModal}
                    onSubmitted={refresh}
                />
            )}
        </div>
    );
};

export default Billing;
