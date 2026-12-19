import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
    FiMessageCircle,
    FiX,
    FiSend,
    FiTrash2,
    FiAlertCircle
} from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";

import MessageContent from "./MessageContent.jsx";
import { sendAssistantMessage } from "../../../apis/assistant.api.js";

const MAX_STORED = 30;   // messages kept in the browser
const MAX_INPUT = 1500;

const SUGGESTIONS = [
    "Explain closures in JavaScript with an example",
    "How should I answer “Tell me about yourself”?",
    "Difference between SQL and NoSQL?",
    "How do Interview Coins work?"
];

const WELCOME =
    "Hi! I am your FresherAI assistant. Ask me any technical doubt, interview question, resume tip or how the app works.";

const ChatAssistant = ({ user, page = "app" }) => {
    const storageKey = `fresherai-chat-${user?.userId || user?.email || "guest"}`;

    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    // load saved chat for this user
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
            setMessages(Array.isArray(saved) ? saved : []);
        } catch {
            setMessages([]);
        }
    }, [storageKey]);

    // save chat
    useEffect(() => {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(messages.slice(-MAX_STORED))
            );
        } catch { /* storage not available */ }
    }, [messages, storageKey]);

    // keep the latest message in view
    useEffect(() => {
        if (open) {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, loading, open]);

    useEffect(() => {
        if (open) setTimeout(() => inputRef.current?.focus(), 150);
    }, [open]);

    const send = async text => {
        const content = text.trim();
        if (!content || loading) return;

        const next = [...messages, { role: "user", content }];

        setMessages(next);
        setInput("");
        setError("");
        setLoading(true);

        try {
            const data = await sendAssistantMessage({
                messages: next.slice(-12),
                page
            });

            setMessages(prev => [
                ...prev,
                { role: "assistant", content: data.reply }
            ]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reach the assistant. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const retry = () => {
        // resend the last question (it is already the last message)
        const last = messages[messages.length - 1];
        if (!last || last.role !== "user") return;

        setMessages(prev => prev.slice(0, -1));
        send(last.content);
    };

    const clearChat = () => {
        if (!messages.length) return;
        if (window.confirm("Clear this conversation?")) {
            setMessages([]);
            setError("");
        }
    };

    const handleKeyDown = e => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send(input);
        }
    };

    return (
        <>
            {/* chat panel */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.97 }}
                        transition={{ duration: 0.18 }}
                        className="fixed z-40 bottom-24 right-4 sm:right-6 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-7rem)] flex flex-col bg-[#0F1016] text-white rounded-2xl border border-white/10 shadow-2xl shadow-black/40 overflow-hidden"
                    >
                        {/* header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#14151D]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/30">
                                    <HiSparkles size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold leading-4">
                                        CrackInterview AI
                                    </p>
                                    <p className="text-[11px] text-green-400 mt-0.5">
                                        ● Online
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    onClick={clearChat}
                                    title="Clear chat"
                                    className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
                                >
                                    <FiTrash2 size={15} />
                                </button>
                                <button
                                    onClick={() => setOpen(false)}
                                    title="Close"
                                    className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
                                >
                                    <FiX size={17} />
                                </button>
                            </div>
                        </div>

                        {/* messages */}
                        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                            {messages.length === 0 && (
                                <div>
                                    <div className="bg-white/5 rounded-2xl rounded-tl-sm px-4 py-3 text-[13px] leading-6 text-white/80">
                                        {WELCOME}
                                    </div>

                                    <p className="text-[11px] text-white/40 mt-4 mb-2">
                                        Try asking
                                    </p>

                                    <div className="flex flex-col gap-2">
                                        {SUGGESTIONS.map(suggestion => (
                                            <button
                                                key={suggestion}
                                                onClick={() => send(suggestion)}
                                                className="text-left text-xs px-3 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-white/75"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {messages.map((message, index) =>
                                message.role === "user" ? (
                                    <div key={index} className="flex justify-end">
                                        <div className="max-w-[85%] bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-[13px] leading-6 whitespace-pre-wrap break-words">
                                            {message.content}
                                        </div>
                                    </div>
                                ) : (
                                    <div key={index} className="flex">
                                        <div className="max-w-[92%] bg-white/5 rounded-2xl rounded-tl-sm px-4 py-2.5 text-white/90">
                                            <MessageContent text={message.content} />
                                        </div>
                                    </div>
                                )
                            )}

                            {loading && (
                                <div className="flex">
                                    <div className="bg-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5">
                                        {[0, 1, 2].map(dot => (
                                            <span
                                                key={dot}
                                                className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce"
                                                style={{ animationDelay: `${dot * 0.15}s` }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5 text-xs text-red-300">
                                    <FiAlertCircle className="mt-0.5 shrink-0" />
                                    <div className="flex-1">
                                        {error}
                                        <button
                                            onClick={retry}
                                            className="ml-2 underline font-semibold"
                                        >
                                            Retry
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div ref={bottomRef} />
                        </div>

                        {/* input */}
                        <div className="border-t border-white/10 p-3 bg-[#14151D]">
                            <div className="flex items-end gap-2">
                                <textarea
                                    ref={inputRef}
                                    value={input}
                                    onChange={e =>
                                        setInput(e.target.value.slice(0, MAX_INPUT))
                                    }
                                    onKeyDown={handleKeyDown}
                                    rows={1}
                                    placeholder="Ask your doubt..."
                                    className="flex-1 resize-none max-h-28 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] outline-none focus:border-white/30 placeholder:text-white/30"
                                    style={{ fieldSizing: "content" }}
                                />

                                <button
                                    onClick={() => send(input)}
                                    disabled={!input.trim() || loading}
                                    className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 text-white flex items-center justify-center disabled:opacity-40"
                                    title="Send"
                                >
                                    <FiSend />
                                </button>
                            </div>

                            <p className="text-[10px] text-white/30 mt-2 text-center">
                                AI can make mistakes. Double-check important answers.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* floating button */}
            <div className="fixed z-40 bottom-5 right-4 sm:right-6">
                {!open && (
                    <span className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-50 animate-ping [animation-duration:2.6s] motion-reduce:animate-none" />
                )}

                <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setOpen(prev => !prev)}
                    title="Ask AI assistant"
                    aria-label="Ask AI assistant"
                    className="relative w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/40 flex items-center justify-center ring-2 ring-white/80"
                >
                    {open ? <FiX size={22} /> : <HiSparkles size={26} />}
                </motion.button>

                {!open && (
                    <span className="absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full bg-white text-indigo-600 text-[9px] font-extrabold leading-none shadow ring-1 ring-indigo-200">
                        AI
                    </span>
                )}
            </div>
        </>
    );
};

export default ChatAssistant;
