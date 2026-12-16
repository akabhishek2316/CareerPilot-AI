import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
    FiMic,
    FiVolume2,
    FiClock,
    FiSend,
    FiCode,
    FiCheck,
    FiArrowRight,
    FiArrowLeft,
    FiHelpCircle,
    FiBriefcase,
    FiAlertTriangle
} from "react-icons/fi";

const formatDuration = seconds => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    if (mins && secs) return `${mins} min ${secs} sec`;
    if (mins) return `${mins} min`;
    return `${secs} sec`;
};

const steps = [
    {
        icon: FiVolume2,
        title: "AI reads the question",
        text: "The AI interviewer reads each question aloud. Listen carefully — the timer has not started yet."
    },
    {
        icon: FiMic,
        title: "Your mic turns on",
        text: "As soon as the AI finishes, the AI video stops and your microphone starts. Whatever you speak is typed in the answer box automatically."
    },
    {
        icon: FiClock,
        title: "Timer starts",
        text: "You get a fixed time for each question. The circular timer shows how much time is left."
    },
    {
        icon: FiSend,
        title: "Submit or auto-submit",
        text: "Press Submit (or Ctrl + Enter) when you are done. If time runs out, your answer is submitted automatically."
    },
    {
        icon: FiCheck,
        title: "Feedback & next question",
        text: "The AI reads out its feedback, says \"Next question\", and moves on. After the last question you get your full report."
    }
];

const rules = [
    "Use Google Chrome or Microsoft Edge and allow microphone access when asked.",
    "Sit in a quiet place and keep your volume on so you can hear the AI.",
    "You can edit the text in the answer box by typing if the mic misses a word.",
    "Use the code button (</>) to write code and add it to your answer in technical questions.",
    "Once time is up the answer is submitted as it is — an empty answer is marked as not answered.",
    "Do not refresh or close the page during the interview.",
    "A question cannot be repeated or skipped once it has been submitted."
];

const InterviewInstructions = ({ interview, onStart, onBack }) => {
    const [agreed, setAgreed] = useState(false);
    const [starting, setStarting] = useState(false);
    const [micWarning, setMicWarning] = useState("");

    // load the voice list early
    useEffect(() => {
        window.speechSynthesis?.getVoices();
    }, []);

    const questions = interview?.questions || [];
    const total = questions.length;
    const startAt = interview?.currentQuestion || 0;
    const remaining = Math.max(0, total - startAt);
    const resuming = startAt > 0;

    const totalSeconds = questions
        .slice(startAt)
        .reduce((sum, q) => sum + (q.timer || 60), 0);

    const handleStart = async () => {
        if (!agreed || starting) return;

        setStarting(true);
        setMicWarning("");

        // Ask for mic permission now (also counts as the click that allows the AI to speak)
        try {
            if (navigator.mediaDevices?.getUserMedia) {
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: true
                });
                stream.getTracks().forEach(track => track.stop());
            }
        } catch (err) {
            console.error("Mic permission error:", err);
            setMicWarning(
                "Microphone access was blocked. You can still type your answers, or allow the mic from the browser address bar."
            );
        }

        // warm up speech so the browser allows the AI voice
        try {
            const synth = window.speechSynthesis;
            synth?.getVoices();

            // silent utterance: wakes up the speech engine so the first question starts instantly
            if (synth && typeof SpeechSynthesisUtterance !== "undefined") {
                const warm = new SpeechSynthesisUtterance(" ");
                warm.volume = 0;
                synth.speak(warm);
            }
        } catch { /* ignore */ }

        onStart();
    };

    const stats = [
        { icon: FiHelpCircle, label: "Total Questions", value: total },
        {
            icon: FiClock,
            label: "Approx. Duration",
            value: formatDuration(totalSeconds)
        },
        {
            icon: FiBriefcase,
            label: "Interview",
            value: `${interview?.type || "-"}`,
            capitalize: true
        }
    ];

    return (
        <div className="min-h-screen bg-[#080910] flex items-center justify-center p-3 sm:p-6 text-white">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-4xl bg-[#0E1016] border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl"
            >
                <div className="p-5 sm:p-8">
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="flex items-center gap-2 text-xs text-gray-400 hover:text-white mb-5"
                        >
                            <FiArrowLeft /> Back
                        </button>
                    )}

                    <h1 className="text-2xl sm:text-3xl font-bold">
                        Before you begin
                    </h1>
                    <p className="text-sm text-gray-400 mt-2">
                        {resuming
                            ? `You are resuming your interview from question ${startAt + 1}. `
                            : ""}
                        Please read the instructions and rules carefully.
                        {interview?.role ? ` Role: ${interview.role}.` : ""}
                    </p>

                    {/* Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
                        {stats.map(({ icon: Icon, label, value, capitalize }) => (
                            <div
                                key={label}
                                className="bg-[#181922] border border-white/5 rounded-xl p-4 flex items-center gap-3"
                            >
                                <div className="p-2.5 rounded-lg bg-white text-black">
                                    <Icon />
                                </div>
                                <div>
                                    <p className="text-[11px] text-gray-400">
                                        {label}
                                    </p>
                                    <p className={`text-base font-semibold ${capitalize ? "capitalize" : ""}`}>
                                        {value}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {resuming && (
                        <p className="text-xs text-gray-400 mt-3">
                            {remaining} of {total} questions remaining.
                        </p>
                    )}

                    <div className="grid md:grid-cols-2 gap-5 mt-6">
                        {/* Process */}
                        <div className="bg-[#181922] border border-white/5 rounded-xl p-5">
                            <h2 className="text-sm font-semibold mb-4">
                                How it works
                            </h2>

                            <div className="space-y-4">
                                {steps.map(({ icon: Icon, title, text }, index) => (
                                    <div key={title} className="flex gap-3">
                                        <div className="shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm">
                                            <Icon />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">
                                                {index + 1}. {title}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1 leading-5">
                                                {text}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Rules */}
                        <div className="bg-[#181922] border border-white/5 rounded-xl p-5">
                            <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                <FiAlertTriangle className="text-yellow-400" />
                                Rules
                            </h2>

                            <ul className="space-y-3">
                                {rules.map(rule => (
                                    <li
                                        key={rule}
                                        className="flex gap-2 text-xs text-gray-300 leading-5"
                                    >
                                        <span className="text-green-400 mt-0.5">
                                            <FiCheck />
                                        </span>
                                        {rule}
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-4 flex items-start gap-2 text-[11px] text-gray-500">
                                <FiCode className="mt-0.5 shrink-0" />
                                <span>
                                    Code written in the editor is added to your answer as text.
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Agree + start */}
                    <label className="flex items-center gap-3 mt-6 text-sm text-gray-300 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={agreed}
                            onChange={e => setAgreed(e.target.checked)}
                            className="w-4 h-4 accent-white"
                        />
                        I have read the instructions and I am ready to start.
                    </label>

                    {micWarning && (
                        <p className="text-xs text-yellow-400 mt-3">
                            {micWarning}
                        </p>
                    )}

                    <button
                        onClick={handleStart}
                        disabled={!agreed || starting}
                        className="w-full mt-5 px-6 py-3.5 rounded-xl bg-white text-black text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40"
                    >
                        {starting
                            ? "Starting..."
                            : resuming
                                ? "Resume Interview"
                                : "Start Interview"}
                        {!starting && <FiArrowRight />}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default InterviewInstructions;
