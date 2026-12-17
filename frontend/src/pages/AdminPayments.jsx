import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiX, FiRefreshCw } from "react-icons/fi";

import {
    getAdminOrders,
    approveOrder,
    rejectOrder,
    getReceiptBlob
} from "../../apis/billing.api.js";

const TABS = [
    { id: "submitted", label: "To verify" },
    { id: "paid", label: "Paid" },
    { id: "rejected", label: "Rejected" },
    { id: "pending_payment", label: "Awaiting payment" },
    { id: "all", label: "All" }
];

const AdminPayments = () => {
    const navigate = useNavigate();

    const [tab, setTab] = useState("submitted");
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");
    const [receiptUrl, setReceiptUrl] = useState("");

    const viewReceipt = async order => {
        try {
            const blob = await getReceiptBlob(order._id);
            setReceiptUrl(URL.createObjectURL(blob));
        } catch {
            setError("Unable to load receipt.");
        }
    };

    const closeReceipt = () => {
        if (receiptUrl) URL.revokeObjectURL(receiptUrl);
        setReceiptUrl("");
    };

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAdminOrders(tab);
            setOrders(data.orders || []);
        } catch (err) {
            setError(
                err.response?.status === 403
                    ? "You are not an admin."
                    : err.response?.data?.message || "Unable to load payments."
            );
        } finally {
            setLoading(false);
        }
    }, [tab]);

    useEffect(() => {
        load();
    }, [load]);

    const handleApprove = async order => {
        if (!window.confirm(
            `Approve ₹${order.amount} (UTR ${order.utr})?\nCheck that this exact amount is in your bank/UPI statement.\n${order.coins} coins will be added.`
        )) return;

        try {
            setBusyId(order._id);
            await approveOrder(order._id);
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Approve failed.");
        } finally {
            setBusyId("");
        }
    };

    const handleReject = async order => {
        const note = window.prompt("Reason for rejecting (shown to user):", "Payment not received");
        if (note === null) return;

        try {
            setBusyId(order._id);
            await rejectOrder(order._id, note);
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Reject failed.");
        } finally {
            setBusyId("");
        }
    };

    return (
        <div className="min-h-screen bg-white text-[#0A0A0A]">
            <div className="max-w-5xl mx-auto px-5 py-8">

                <div className="flex items-center justify-between">
                    <div>
                        <button
                            onClick={() => navigate("/billing")}
                            className="flex items-center gap-2 text-xs text-black/50 mb-3"
                        >
                            <FiArrowLeft /> Back
                        </button>
                        <h1 className="text-2xl font-extrabold">Payments</h1>
                        <p className="text-xs text-black/45 mt-1">
                            Match the amount and UTR with your bank / UPI app before approving.
                        </p>
                    </div>

                    <button
                        onClick={load}
                        className="h-9 px-3 rounded-lg border border-black/10 text-xs font-semibold flex items-center gap-2"
                    >
                        <FiRefreshCw /> Refresh
                    </button>
                </div>

                <div className="flex flex-wrap gap-2 mt-6">
                    {TABS.map(t => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={`h-8 px-3 rounded-full text-xs font-semibold border ${
                                tab === t.id
                                    ? "bg-black text-white border-black"
                                    : "border-black/10 text-black/60"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {error && <p className="text-sm text-red-500 mt-4">{error}</p>}

                <div className="mt-5 rounded-2xl border border-black/10 overflow-hidden">
                    {loading && (
                        <p className="p-6 text-sm text-black/45">Loading...</p>
                    )}

                    {!loading && orders.length === 0 && !error && (
                        <p className="p-8 text-sm text-black/45 text-center">
                            No payments here.
                        </p>
                    )}

                    {orders.map(order => (
                        <div
                            key={order._id}
                            className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 border-b border-black/5 last:border-b-0"
                        >
                            <div className="flex-1 min-w-[200px]">
                                <p className="text-sm font-semibold">
                                    {order.userName || "User"}{" "}
                                    <span className="text-black/40 font-normal">
                                        {order.userEmail}
                                    </span>
                                </p>
                                <p className="text-xs text-black/45 mt-0.5">
                                    {order.planName} · {order.coins} coins ·{" "}
                                    {order.orderCode} ·{" "}
                                    {new Date(order.createdAt).toLocaleString("en-IN")}
                                </p>
                            </div>

                            <div>
                                <p className="text-base font-extrabold">₹{order.amount}</p>
                                <p className="text-[11px] text-black/45">
                                    UTR: {order.utr || "—"}
                                </p>
                            </div>

                            {order.hasReceipt && (
                                <button
                                    onClick={() => viewReceipt(order)}
                                    className="h-9 px-3 rounded-lg border border-black/10 text-xs font-semibold"
                                >
                                    View receipt
                                </button>
                            )}

                            {order.status === "submitted" ? (
                                <div className="flex gap-2">
                                    <button
                                        disabled={busyId === order._id}
                                        onClick={() => handleApprove(order)}
                                        className="h-9 px-4 rounded-lg bg-green-600 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                                    >
                                        <FiCheck /> Approve
                                    </button>
                                    <button
                                        disabled={busyId === order._id}
                                        onClick={() => handleReject(order)}
                                        className="h-9 px-4 rounded-lg bg-red-50 text-red-600 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                                    >
                                        <FiX /> Reject
                                    </button>
                                </div>
                            ) : (
                                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/5 capitalize">
                                    {order.status.replace("_", " ")}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {receiptUrl && (
                <div
                    className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
                    onClick={closeReceipt}
                >
                    <img
                        src={receiptUrl}
                        alt="Payment receipt"
                        className="max-h-[90vh] max-w-full rounded-xl"
                        onClick={e => e.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
};

export default AdminPayments;
