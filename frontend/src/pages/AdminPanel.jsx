import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiCheck, FiX, FiRefreshCw, FiMail, FiRotateCcw } from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import api from "../utils/axios";
import {
    getAdminOrders,
    approveOrder,
    rejectOrder,
    getReceiptBlob
} from "../../apis/billing.api.js";
import { getAdminContacts, setContactStatus } from "../../apis/contact.api.js";

const ORDER_FILTERS = [
    { id: "submitted", label: "To verify" },
    { id: "paid", label: "Paid" },
    { id: "rejected", label: "Rejected" },
    { id: "pending_payment", label: "Awaiting payment" },
    { id: "all", label: "All" }
];

const MESSAGE_FILTERS = [
    { id: "new", label: "New" },
    { id: "resolved", label: "Resolved" },
    { id: "", label: "All" }
];

const TOPIC_LABEL = {
    payment: "Payment problem",
    coins: "Coins not added",
    technical: "Technical problem",
    account: "Account / login",
    feedback: "Feedback",
    other: "Other"
};

const errText = (err, fallback) =>
    err.response?.status === 403
        ? "You do not have admin access."
        : err.response?.data?.message || fallback;

/* ------------------------------ Payments ------------------------------ */

const PaymentsTab = ({ onCount }) => {
    const [filter, setFilter] = useState("submitted");
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");
    const [receiptUrl, setReceiptUrl] = useState("");

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAdminOrders(filter);
            setOrders(data.orders || []);
            if (filter === "submitted") onCount?.((data.orders || []).length);
        } catch (err) {
            setError(errText(err, "Unable to load payments."));
        } finally {
            setLoading(false);
        }
    }, [filter, onCount]);

    useEffect(() => {
        load();
    }, [load]);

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
        <>
            <div className="flex flex-wrap items-center gap-2">
                {ORDER_FILTERS.map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className={`h-8 px-3 rounded-full text-xs font-semibold border transition ${
                            filter === f.id
                                ? "bg-black text-white border-black"
                                : "border-gray-300 text-gray-600 hover:bg-gray-100"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}

                <button
                    onClick={load}
                    className="ml-auto h-8 px-3 rounded-lg border border-gray-300 text-xs font-semibold flex items-center gap-2 hover:bg-gray-100"
                >
                    <FiRefreshCw /> Refresh
                </button>
            </div>

            <p className="text-xs text-gray-500 mt-3">
                Match the amount and UTR with your bank / UPI app before approving.
            </p>

            {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

            <div className="mt-4 rounded-2xl border border-gray-200 bg-white overflow-hidden">
                {loading && <p className="p-6 text-sm text-gray-500">Loading...</p>}

                {!loading && orders.length === 0 && !error && (
                    <p className="p-8 text-sm text-gray-500 text-center">No payments here.</p>
                )}

                {orders.map(order => (
                    <div
                        key={order._id}
                        className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 border-b border-gray-100 last:border-b-0"
                    >
                        <div className="flex-1 min-w-[200px]">
                            <p className="text-sm font-semibold">
                                {order.userName || "User"}{" "}
                                <span className="text-gray-500 font-normal">{order.userEmail}</span>
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {order.planName} · {order.coins} coins · {order.orderCode} ·{" "}
                                {new Date(order.createdAt).toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div>
                            <p className="text-base font-extrabold">₹{order.amount}</p>
                            <p className="text-[11px] text-gray-500">UTR: {order.utr || "—"}</p>
                        </div>

                        {order.hasReceipt && (
                            <button
                                onClick={() => viewReceipt(order)}
                                className="h-9 px-3 rounded-lg border border-gray-300 text-xs font-semibold hover:bg-gray-100"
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
                            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 capitalize">
                                {order.status.replace("_", " ")}
                            </span>
                        )}
                    </div>
                ))}
            </div>

            {receiptUrl && (
                <div
                    className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"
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
        </>
    );
};

/* ------------------------------ Messages ------------------------------ */

const MessagesTab = ({ onCount }) => {
    const [filter, setFilter] = useState("new");
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAdminContacts(filter);
            setContacts(data.contacts || []);
            onCount?.(data.newCount || 0);
        } catch (err) {
            setError(errText(err, "Unable to load messages."));
        } finally {
            setLoading(false);
        }
    }, [filter, onCount]);

    useEffect(() => {
        load();
    }, [load]);

    const toggle = async c => {
        setBusyId(c._id);
        try {
            await setContactStatus(c._id, c.status === "new" ? "resolved" : "new");
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Could not update the message.");
        } finally {
            setBusyId("");
        }
    };

    const replyLink = c =>
        `mailto:${c.email}?subject=${encodeURIComponent(
            "Re: " + (TOPIC_LABEL[c.topic] || "Your message") + " - CrackInterview"
        )}`;

    return (
        <>
            <div className="flex flex-wrap items-center gap-2">
                {MESSAGE_FILTERS.map(f => (
                    <button
                        key={f.label}
                        onClick={() => setFilter(f.id)}
                        className={`h-8 px-3 rounded-full text-xs font-semibold border transition ${
                            filter === f.id
                                ? "bg-black text-white border-black"
                                : "border-gray-300 text-gray-600 hover:bg-gray-100"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}

                <button
                    onClick={load}
                    className="ml-auto h-8 px-3 rounded-lg border border-gray-300 text-xs font-semibold flex items-center gap-2 hover:bg-gray-100"
                >
                    <FiRefreshCw /> Refresh
                </button>
            </div>

            {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

            {loading ? (
                <p className="py-12 text-sm text-center text-gray-500">Loading...</p>
            ) : contacts.length === 0 && !error ? (
                <p className="py-12 text-sm text-center text-gray-500">No messages.</p>
            ) : (
                <div className="mt-4 space-y-4">
                    {contacts.map(c => (
                        <div key={c._id} className="rounded-2xl border border-gray-200 bg-white p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="font-semibold text-sm">{c.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {c.email}
                                        {c.phone ? ` · ${c.phone}` : ""}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold text-gray-700">
                                        {TOPIC_LABEL[c.topic] || "Other"}
                                    </span>
                                    <span
                                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                                            c.status === "new"
                                                ? "bg-amber-100 text-amber-700"
                                                : "bg-green-100 text-green-700"
                                        }`}
                                    >
                                        {c.status === "new" ? "New" : "Resolved"}
                                    </span>
                                </div>
                            </div>

                            {c.orderCode && (
                                <p className="mt-3 text-xs">
                                    <span className="text-gray-500">Order code:</span>{" "}
                                    <span className="font-mono font-semibold">{c.orderCode}</span>
                                </p>
                            )}

                            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-800">
                                {c.message}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                                <p className="text-[11px] text-gray-400">
                                    {new Date(c.createdAt).toLocaleString("en-IN")}
                                    {c.userId ? " · logged-in user" : " · visitor"}
                                </p>
                                <div className="flex gap-2">
                                    <a
                                        href={replyLink(c)}
                                        className="h-9 px-4 rounded-lg bg-black text-white text-xs font-semibold flex items-center gap-2 hover:bg-gray-800"
                                    >
                                        <FiMail /> Reply
                                    </a>
                                    <button
                                        onClick={() => toggle(c)}
                                        disabled={busyId === c._id}
                                        className="h-9 px-4 rounded-lg border border-gray-300 text-xs font-semibold flex items-center gap-2 hover:bg-gray-100 disabled:opacity-60"
                                    >
                                        {c.status === "new"
                                            ? <><FiCheck /> Mark resolved</>
                                            : <><FiRotateCcw /> Reopen</>}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
};

/* ------------------------------- Page -------------------------------- */

const AdminPanel = ({ user, setUser }) => {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();

    const tab = params.get("tab") === "messages" ? "messages" : "payments";
    const [toVerify, setToVerify] = useState(null);
    const [newMessages, setNewMessages] = useState(null);

    // tell the sidebar badge to refresh right away
    const notifySidebar = () => window.dispatchEvent(new Event("admin-counts-changed"));

    const updatePayments = useCallback(n => {
        setToVerify(n);
        notifySidebar();
    }, []);

    const updateMessages = useCallback(n => {
        setNewMessages(n);
        notifySidebar();
    }, []);

    // keep both tab badges live (every 30 s and when the tab is focused)
    useEffect(() => {
        let alive = true;

        const refresh = () => {
            getAdminOrders("submitted")
                .then(d => alive && setToVerify((d.orders || []).length))
                .catch(() => {});
            getAdminContacts("new")
                .then(d => alive && setNewMessages(d.newCount || 0))
                .catch(() => {});
        };

        refresh();
        const timer = setInterval(refresh, 30000);
        window.addEventListener("focus", refresh);

        return () => {
            alive = false;
            clearInterval(timer);
            window.removeEventListener("focus", refresh);
        };
    }, []);

    const handleNavigate = target => {
        const routes = { "resume-scorer": "/scorer", "resume-builder": "/resume" };
        if (routes[target]) navigate(routes[target]);
    };

    const handleLogout = async () => {
        try {
            await api.post("/api/auth/logout");
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            setUser?.(null);
        }
    };

    const tabs = [
        { id: "payments", label: "Payments", count: toVerify },
        { id: "messages", label: "Messages", count: newMessages }
    ];

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 flex">
            <Sidebar
                user={user}
                coins={user?.interviewCoin ?? 150}
                activeItem="admin"
                onNavigate={handleNavigate}
                onCreateInterview={() => navigate("/interview")}
                onLogout={handleLogout}
            />

            <main className="flex-1 min-w-0 p-5 md:p-8 pt-16 md:pt-8">
                <div className="max-w-5xl">
                    <div className="pb-5 mb-6 border-b border-gray-200">
                        <p className="text-sm text-gray-500 font-medium mb-2">Admin</p>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                            Admin Panel
                        </h1>
                    </div>

                    <div className="inline-flex rounded-xl bg-gray-200/70 p-1 mb-6">
                        {tabs.map(t => (
                            <button
                                key={t.id}
                                onClick={() => setParams(t.id === "payments" ? {} : { tab: t.id })}
                                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition ${
                                    tab === t.id
                                        ? "bg-white text-black shadow-sm"
                                        : "text-gray-600 hover:text-black"
                                }`}
                            >
                                {t.label}
                                {t.count > 0 && (
                                    <span className="min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center">
                                        {t.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {tab === "payments" ? (
                        <PaymentsTab onCount={updatePayments} />
                    ) : (
                        <MessagesTab onCount={updateMessages} />
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminPanel;
