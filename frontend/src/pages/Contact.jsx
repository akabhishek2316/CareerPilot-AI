import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiMail, FiPhone, FiMessageCircle, FiClock, FiCheckCircle } from "react-icons/fi";

import { getSupportInfo, sendContactMessage } from "../../apis/contact.api.js";

const TOPICS = [
    { value: "payment", label: "Payment problem" },
    { value: "coins", label: "Coins not added" },
    { value: "technical", label: "Technical problem" },
    { value: "account", label: "Account / login" },
    { value: "feedback", label: "Feedback or suggestion" },
    { value: "other", label: "Something else" }
];

const FAQ = [
    {
        q: "I paid but my coins are not added.",
        a: "Payments are verified manually. Please make sure you uploaded the receipt and UTR number. Verification usually needs some time; if it takes too long, send us your order code below."
    },
    {
        q: "Where can I find my order code?",
        a: "Open the Billing page. Your order code is shown on each order in the order history."
    },
    {
        q: "The microphone or voice is not working.",
        a: "Use the latest Google Chrome or Microsoft Edge and allow microphone access in the browser. Speech recognition is not available in some browsers."
    }
];

const Contact = ({ user }) => {
    const navigate = useNavigate();

    const [support, setSupport] = useState({});
    const [form, setForm] = useState({
        name: user?.name || "",
        email: user?.email || "",
        phone: "",
        topic: "payment",
        orderCode: "",
        message: "",
        website: "" // hidden spam trap
    });
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);

    useEffect(() => {
        getSupportInfo()
            .then((d) => setSupport(d.support || {}))
            .catch(() => setSupport({}));
    }, []);

    useEffect(() => {
        if (!user) return;
        setForm((f) => ({
            ...f,
            name: f.name || user.name || "",
            email: f.email || user.email || ""
        }));
    }, [user]);

    const update = (key) => (e) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        if (sending) return;

        setError("");
        setSending(true);

        try {
            await sendContactMessage(form);
            setSent(true);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not send your message. Please try again."
            );
        } finally {
            setSending(false);
        }
    };

    const hasDirect = support.email || support.phone || support.whatsapp;
    const needsOrder = form.topic === "payment" || form.topic === "coins";

    const inputCls =
        "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-black focus:ring-2 focus:ring-black/10";

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            {/* header */}
            <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
                    <button
                        onClick={() => navigate(user ? "/dashboard" : "/")}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-100"
                        aria-label="Back"
                    >
                        <FiArrowLeft />
                    </button>

                    <div>
                        <p className="text-base font-bold leading-tight">CrackInterview</p>
                        <p className="text-xs text-gray-500">Contact &amp; Support</p>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
                <div className="mb-8 max-w-2xl">
                    <h1 className="text-3xl font-bold sm:text-4xl">How can we help?</h1>
                    <p className="mt-3 text-gray-600">
                        Having a problem with a payment, coins or the app? Send us a message
                        and we will reply on your e-mail.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    {/* left column */}
                    <div className="space-y-6 lg:col-span-2">
                        {hasDirect && (
                            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                <h2 className="mb-4 text-lg font-semibold">Contact us directly</h2>

                                <div className="space-y-4 text-sm">
                                    {support.email && (
                                        <a href={`mailto:${support.email}`} className="flex items-center gap-3 hover:underline">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white"><FiMail /></span>
                                            <span>
                                                <span className="block text-xs text-gray-500">E-mail</span>
                                                {support.email}
                                            </span>
                                        </a>
                                    )}

                                    {support.whatsapp && (
                                        <a
                                            href={`https://wa.me/${support.whatsapp}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-3 hover:underline"
                                        >
                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white"><FiMessageCircle /></span>
                                            <span>
                                                <span className="block text-xs text-gray-500">WhatsApp</span>
                                                Chat with us
                                            </span>
                                        </a>
                                    )}

                                    {support.phone && (
                                        <a href={`tel:${support.phone}`} className="flex items-center gap-3 hover:underline">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white"><FiPhone /></span>
                                            <span>
                                                <span className="block text-xs text-gray-500">Phone</span>
                                                {support.phone}
                                            </span>
                                        </a>
                                    )}

                                    {support.hours && (
                                        <div className="flex items-center gap-3 text-gray-600">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-700"><FiClock /></span>
                                            <span>
                                                <span className="block text-xs text-gray-500">Support hours</span>
                                                {support.hours}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <h2 className="mb-3 text-lg font-semibold">Quick answers</h2>
                            <div className="divide-y divide-gray-100">
                                {FAQ.map((item) => (
                                    <details key={item.q} className="group py-3">
                                        <summary className="cursor-pointer list-none text-sm font-medium text-gray-900 marker:hidden">
                                            {item.q}
                                        </summary>
                                        <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.a}</p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* form */}
                    <div className="lg:col-span-3">
                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
                            {sent ? (
                                <div className="py-10 text-center">
                                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
                                        <FiCheckCircle />
                                    </div>
                                    <h2 className="text-2xl font-bold">Message sent</h2>
                                    <p className="mx-auto mt-2 max-w-sm text-sm text-gray-600">
                                        Thank you for contacting us. We will reply to{" "}
                                        <b>{form.email}</b>.
                                    </p>
                                    <button
                                        onClick={() => navigate(user ? "/dashboard" : "/")}
                                        className="mt-6 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
                                    >
                                        Okay, got it
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={submit} className="space-y-5">
                                    <h2 className="text-xl font-semibold">Send us a message</h2>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium">Name *</label>
                                            <input className={inputCls} value={form.name} onChange={update("name")} maxLength={80} placeholder="Your name" required />
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium">E-mail *</label>
                                            <input type="email" className={inputCls} value={form.email} onChange={update("email")} maxLength={120} placeholder="you@example.com" required />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium">Topic *</label>
                                            <select className={inputCls} value={form.topic} onChange={update("topic")}>
                                                {TOPICS.map((t) => (
                                                    <option key={t.value} value={t.value}>{t.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium">Phone (optional)</label>
                                            <input className={inputCls} value={form.phone} onChange={update("phone")} maxLength={20} placeholder="+91 98765 43210" />
                                        </div>
                                    </div>

                                    {needsOrder && (
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium">Order code (optional)</label>
                                            <input className={inputCls} value={form.orderCode} onChange={update("orderCode")} maxLength={40} placeholder="Shown on the Billing page" />
                                        </div>
                                    )}

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium">Message *</label>
                                        <textarea
                                            rows={6}
                                            className={`${inputCls} resize-y`}
                                            value={form.message}
                                            onChange={update("message")}
                                            maxLength={2000}
                                            placeholder="Describe your problem. For payment issues, include the amount, UTR number and date."
                                            required
                                        />
                                        <p className="mt-1 text-right text-xs text-gray-400">{form.message.length}/2000</p>
                                    </div>

                                    {/* hidden spam trap */}
                                    <input
                                        type="text"
                                        name="website"
                                        value={form.website}
                                        onChange={update("website")}
                                        tabIndex={-1}
                                        autoComplete="off"
                                        aria-hidden="true"
                                        className="absolute left-[-9999px] h-0 w-0 opacity-0"
                                    />

                                    {error && (
                                        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                            {error}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={sending}
                                        className="w-full rounded-xl bg-black px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {sending ? "Sending..." : "Send message"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Contact;
