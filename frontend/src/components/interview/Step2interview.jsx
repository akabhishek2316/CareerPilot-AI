
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import Editor from "@monaco-editor/react";

import {
    FiMic,
    FiMicOff,
    FiVideo,
    FiVideoOff,
    FiCode,
    FiSend,
    FiArrowRight,
    FiCheck,
    FiMessageSquare,
    FiX,
    FiCopy
} from "react-icons/fi";

import maleVideo from "../../assets/male-ai.mp4";
import femaleVideo from "../../assets/female-ai.mp4";

import {
    getInterview,
    submitInterviewAnswer
} from "../../../apis/interview.api.js";


// Pick a voice matching the AI avatar (female video -> female voice)
const FEMALE_HINTS = /zira|samantha|aria|jenny|heera|neerja|swara|veena|karen|moira|tessa|susan|hazel|libby|sonia|female|woman|victoria|fiona|google uk english female|google us english/i;
const MALE_HINTS = /david|mark|james|george|ravi|prabhat|hemant|rishi|alex|daniel|fred|thomas|guy|ryan|male(?!.*female)|man\b/i;

const pickVoice = gender => {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    if (!voices.length) return null;

    const english = voices.filter(v => /^en/i.test(v.lang));
    const pool = english.length ? english : voices;

    const isFemale = v => FEMALE_HINTS.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, ""));
    const isMale = v => MALE_HINTS.test(v.name) && !FEMALE_HINTS.test(v.name);

    const wanted = gender === "female"
        ? pool.filter(isFemale)
        : pool.filter(isMale);

    const preferred =
        wanted.find(v => /en-IN/i.test(v.lang)) ||
        wanted.find(v => /en-US/i.test(v.lang)) ||
        wanted[0];

    if (preferred) return preferred;

    // fallback: at least avoid the opposite gender
    return pool.find(v => gender === "female" ? !isMale(v) : !isFemale(v)) || null;
};

const Step2interview = ({ interviewData: initialInterview, user }) => {
    const navigate = useNavigate();
    const { id } = useParams();

    

    const [interview, setInterview] = useState(initialInterview || null);
    const [currentIndex, setCurrentIndex] = useState(
        initialInterview?.currentQuestion || 0
    );

    const [answer, setAnswer] = useState("");
    const [feedback, setFeedback] = useState(null);
    const [report, setReport] = useState(null);

    const [loadingPage, setLoadingPage] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [timeLeft, setTimeLeft] = useState(60);
    const [timerActive, setTimerActive] = useState(false);

    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(false);
    const [codeOpen, setCodeOpen] = useState(false);

    const [voiceGender] = useState("female");

    const [code, setCode] = useState(
        "// Write your solution here\n\n"
    );
    const [language, setLanguage] = useState("javascript");

    const aiVideoRef = useRef(null);
    const userVideoRef = useRef(null);
    const streamRef = useRef(null);

    // --- Voice interview flow ---
    // phase: reading -> answering -> submitting -> feedback -> (next question) / done
    const [phase, setPhase] = useState("reading");
    const [listening, setListening] = useState(false);
    const [interim, setInterim] = useState("");

    const phaseRef = useRef("reading");
    const answerRef = useRef("");
    const interimRef = useRef("");
    const micOnRef = useRef(true);
    const recognitionRef = useRef(null);
    const wantListeningRef = useRef(false);
    const submittingRef = useRef(false);
    const handleSubmitRef = useRef(() => {});
    const handleNextRef = useRef(() => {});

    const questions = interview?.questions || [];
    const question = questions[currentIndex];

    const videoSource =
        voiceGender === "female" ? femaleVideo : maleVideo;

    // Fetch complete interview
    useEffect(() => {
        let cancelled = false;

        const loadInterview = async () => {
            try {
                setLoadingPage(true);
                setError("");

                const interviewId = id || initialInterview?._id;

                if (!interviewId) {
                    throw new Error("Interview ID not found.");
                }

                if (
                    initialInterview?._id === interviewId &&
                    initialInterview?.questions?.length
                ) {
                    if (!cancelled) {
                        setInterview(initialInterview);
                        setCurrentIndex(
                            initialInterview.currentQuestion || 0
                        );
                    }
                } else {
                    const response = await getInterview(interviewId);

                    if (!response.success && !response.status) {
                        throw new Error(
                            response.message || "Unable to load interview."
                        );
                    }

                    if (!cancelled) {
                        setInterview(response.interview);
                        setCurrentIndex(
                            response.interview.currentQuestion || 0
                        );
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    console.error(err);
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load interview."
                    );
                }
            } finally {
                if (!cancelled) setLoadingPage(false);
            }
        };

        loadInterview();

        return () => {
            cancelled = true;
        };
    }, [id, initialInterview]);

    const changePhase = next => {
        phaseRef.current = next;
        setPhase(next);
    };

    const updateAnswer = value => {
        answerRef.current = value;
        setAnswer(value);
    };

    useEffect(() => {
        micOnRef.current = micOn;
    }, [micOn]);

    // ---------- Speech recognition (mic -> answer field) ----------
    const stopListening = () => {
        wantListeningRef.current = false;
        const rec = recognitionRef.current;
        recognitionRef.current = null;

        if (rec) {
            rec.onend = null;
            rec.onresult = null;
            rec.onerror = null;
            try { rec.stop(); } catch { /* already stopped */ }
        }

        interimRef.current = "";
        setInterim("");
        setListening(false);
    };

    const startListening = () => {
        const SR =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SR) {
            setError(
                "Voice input is not supported in this browser. Please use Chrome/Edge, or type your answer."
            );
            return;
        }

        stopListening();

        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-IN";

        rec.onstart = () => setListening(true);

        rec.onresult = event => {
            let finalText = "";
            let interimText = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const text = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalText += text;
                else interimText += text;
            }

            if (finalText.trim()) {
                const base = answerRef.current.replace(/\s+$/, "");
                updateAnswer((base ? base + " " : "") + finalText.trim());
            }

            interimRef.current = interimText;
            setInterim(interimText);
        };

        rec.onerror = event => {
            if (
                event.error === "not-allowed" ||
                event.error === "service-not-allowed"
            ) {
                wantListeningRef.current = false;
                setListening(false);
                setError(
                    "Microphone permission denied. Allow mic access or type your answer."
                );
            }
        };

        // Chrome stops recognition after silence -> restart while answering
        rec.onend = () => {
            setListening(false);

            if (
                wantListeningRef.current &&
                phaseRef.current === "answering"
            ) {
                try {
                    rec.start();
                } catch { /* ignore */ }
            }
        };

        wantListeningRef.current = true;
        recognitionRef.current = rec;

        try {
            rec.start();
        } catch (err) {
            console.error("Mic start error:", err);
        }
    };

    const toggleMic = () => {
        const next = !micOn;
        setMicOn(next);
        micOnRef.current = next;

        if (!next) {
            stopListening();
        } else if (phaseRef.current === "answering") {
            startListening();
        }
    };

    // ---------- Camera ----------
    const stopCamera = () => {
        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;
        setCameraOn(false);
    };

    // ---------- Reset + read question aloud whenever question changes ----------
    useEffect(() => {
        if (!question) return;

        let finished = false;
        let startTimer = null;
        let fallbackTimer = null;

        updateAnswer(question.userAnswer || "");
        setFeedback(null);
        setReport(null);
        setError("");
        setCode("// Write your solution here\n\n");
        setTimeLeft(question.timer || 60);
        setTimerActive(false);
        submittingRef.current = false;

        stopListening();
        stopCamera();
        changePhase("reading");

        // Reading finished -> AI video off, mic on, timer starts
        const finishReading = () => {
            if (finished) return;
            finished = true;
            clearTimeout(startTimer);
            clearTimeout(fallbackTimer);

            changePhase("answering");
            setTimerActive(true);

            if (micOnRef.current) startListening();
        };

        const text = question.question || "";
        const synth = window.speechSynthesis;
        const estimatedMs =
            Math.max(3000, text.split(/\s+/).length * 600) + 1500;

        if (synth && typeof SpeechSynthesisUtterance !== "undefined") {
            synth.cancel();

            const speak = () => {
                if (finished) return;

                const utterance = new SpeechSynthesisUtterance(text);
                const voice = pickVoice(voiceGender);

                if (voice) {
                    utterance.voice = voice;
                    utterance.lang = voice.lang;
                } else {
                    utterance.lang = "en-US";
                }

                utterance.rate = 0.85; // slower, easy to follow
                utterance.pitch = voiceGender === "female" ? 1.1 : 0.9;
                utterance.onend = finishReading;
                utterance.onerror = finishReading;

                // If the browser blocks speech (no user gesture), don't hang
                startTimer = setTimeout(() => {
                    if (!synth.speaking) {
                        fallbackTimer = setTimeout(finishReading, estimatedMs);
                    }
                }, 2000);

                synth.speak(utterance);
            };

            // voices load asynchronously in Chrome/Edge
            if (synth.getVoices().length) {
                speak();
            } else {
                let spoke = false;
                const once = () => {
                    if (spoke) return;
                    spoke = true;
                    synth.removeEventListener("voiceschanged", once);
                    speak();
                };
                synth.addEventListener("voiceschanged", once);
                setTimeout(once, 1000);
            }
        } else {
            fallbackTimer = setTimeout(finishReading, estimatedMs);
        }

        return () => {
            finished = true;
            clearTimeout(startTimer);
            clearTimeout(fallbackTimer);
            window.speechSynthesis?.cancel();
        };
    }, [currentIndex, interview?._id]);

    // AI video plays only while the AI is reading the question
    useEffect(() => {
        const video = aiVideoRef.current;
        if (!video) return;

        if (phase === "reading") {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    }, [phase, loadingPage, report]);

    // ---------- Timer (auto submit at 0) ----------
    useEffect(() => {
        if (phase !== "answering" || !timerActive) return;

        if (timeLeft <= 0) {
            setTimerActive(false);
            handleSubmitRef.current(true);
            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft(prev => Math.max(0, prev - 1));
        }, 1000);

        return () => clearTimeout(timer);
    }, [phase, timerActive, timeLeft]);

    // Auto go to next question after feedback
    useEffect(() => {
        if (phase !== "feedback" || report) return;

        const timer = setTimeout(() => handleNextRef.current(), 6000);
        return () => clearTimeout(timer);
    }, [phase, report]);

    // Camera controls
    const toggleCamera = async () => {
        if (cameraOn) {
            stopCamera();
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

            streamRef.current = stream;
            setCameraOn(true);
        } catch (err) {
            console.error("Camera error:", err);
            setError("Camera permission denied or camera unavailable.");
        }
    };

    // Attach stream once the <video> element is rendered
    useEffect(() => {
        if (cameraOn && userVideoRef.current && streamRef.current) {
            userVideoRef.current.srcObject = streamRef.current;
            userVideoRef.current.play().catch(() => {});
        }
    }, [cameraOn]);

    // Cleanup everything on unmount
    useEffect(() => {
        return () => {
            streamRef.current?.getTracks().forEach(track => track.stop());
            wantListeningRef.current = false;
            const rec = recognitionRef.current;
            if (rec) {
                rec.onend = null;
                try { rec.stop(); } catch { /* ignore */ }
            }
            window.speechSynthesis?.cancel();
        };
    }, []);

    // Add code to answer
    const addCodeToAnswer = () => {
        if (!code.trim()) return;

        const codeBlock =
            `\n\n[Code Solution - ${language}]\n` +
            code +
            "\n[End Code Solution]\n";

        updateAnswer(answerRef.current + codeBlock);
        setCodeOpen(false);
    };

    // Copy code
    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(code);
        } catch (err) {
            console.error("Copy failed:", err);
            setError("Unable to copy code.");
        }
    };

    // Submit answer (manual or auto on timeout)
    const handleSubmit = async (auto = false) => {
        if (submittingRef.current || !interview?._id) return;
        if (phaseRef.current !== "answering") return;

        // include any half-recognized words
        let text = (
            answerRef.current + " " + (interimRef.current || "")
        ).trim();

        if (!text) {
            // nothing to send: only allowed on timeout
            if (auto === true || timeLeft <= 0) {
                text = "No answer provided (time expired).";
            } else {
                return;
            }
        }

        try {
            submittingRef.current = true;
            setLoading(true);
            setError("");
            setTimerActive(false);
            stopListening();
            changePhase("submitting");
            updateAnswer(text);

            const result = await submitInterviewAnswer({
                interviewId: interview._id,
                answer: text
            });

            if (!result.success) {
                throw new Error(result.message || "Submission failed.");
            }

            // Final question completed
            if (result.completed) {
                window.speechSynthesis?.cancel();
                setFeedback(
                    result.interview?.questions?.[currentIndex]?.feedback || null
                );
                setReport(result.interview);
                changePhase("done");
                return;
            }

            // Save current feedback and next question
            setFeedback(result.feedback || null);
            changePhase("feedback");

            setInterview(prev => {
                const updatedQuestions = [...prev.questions];

                updatedQuestions[currentIndex] = {
                    ...updatedQuestions[currentIndex],
                    userAnswer: text,
                    feedback: result.feedback || {}
                };

                updatedQuestions[result.currentQuestion] = result.question;

                return {
                    ...prev,
                    questions: updatedQuestions,
                    currentQuestion: result.currentQuestion
                };
            });

        } catch (err) {
            console.error("Answer submission error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to submit answer."
            );

            // allow manual retry (timer stays at its current value)
            changePhase("answering");
            if (timeLeft > 0) setTimerActive(true);
            if (micOnRef.current) startListening();
        } finally {
            submittingRef.current = false;
            setLoading(false);
        }
    };

    // Next question
    const handleNextQuestion = () => {
        if (report) return;

        setCurrentIndex(prev => prev + 1);
    };

    // keep latest handlers available to timers / effects
    handleSubmitRef.current = handleSubmit;
    handleNextRef.current = handleNextQuestion;

    // Keyboard shortcut
    useEffect(() => {
        const handleKeyDown = event => {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key === "Enter"
            ) {
                if (!codeOpen && phaseRef.current === "answering") {
                    event.preventDefault();
                    handleSubmitRef.current(false);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [codeOpen]);

    const formatTime = seconds => {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        return `${minutes}:${String(remaining).padStart(2, "0")}`;
    };

    // Loading screen
    if (loadingPage) {
        return (
            <div className="min-h-screen bg-[#080910] flex items-center justify-center text-white">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm text-gray-400">
                        Preparing your interview...
                    </p>
                </div>
            </div>
        );
    }

    // Error screen
    if (error && !interview) {
        return (
            <div className="min-h-screen bg-[#080910] flex items-center justify-center p-5 text-white">
                <div className="max-w-md text-center">
                    <h2 className="text-xl font-bold mb-3">
                        Interview unavailable
                    </h2>
                    <p className="text-sm text-red-400">{error}</p>
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="mt-5 px-6 py-3 bg-white text-black rounded-xl"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!question && !report) {
        return (
            <div className="min-h-screen bg-[#080910] flex items-center justify-center text-white">
                <div className="text-center">
                    <h2 className="text-xl font-bold">
                        No interview questions found
                    </h2>
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="mt-5 bg-white text-black px-5 py-3 rounded-xl"
                    >
                        Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#080910] flex items-center justify-center p-3 sm:p-6 text-white">

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-6xl bg-[#0E1016] border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl"
            >

                {report ? (
                    /* FINAL REPORT */
                    <div className="p-6 sm:p-10">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 rounded-full bg-green-500/15 text-green-400 flex items-center justify-center mx-auto mb-4 text-3xl">
                                <FiCheck />
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold">
                                Interview Completed!
                            </h1>
                            <p className="text-gray-400 text-sm mt-2">
                                Here is your interview performance report.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 mb-6">
                            <div className="bg-[#191A23] rounded-xl p-5">
                                <p className="text-gray-400 text-sm">Overall Score</p>
                                <p className="text-4xl font-bold mt-2">
                                    {report.overallScore ?? 0}
                                </p>
                            </div>
                            <div className="bg-[#191A23] rounded-xl p-5">
                                <p className="text-gray-400 text-sm">Questions</p>
                                <p className="text-4xl font-bold mt-2">
                                    {report.questions?.length || 0}
                                </p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-[#191A23] rounded-xl p-5">
                                <h3 className="font-semibold text-green-400 mb-3">
                                    Strengths
                                </h3>
                                {(report.strength || []).map((item, i) => (
                                    <p key={i} className="text-sm text-gray-300 mb-2">
                                        • {item}
                                    </p>
                                ))}
                            </div>

                            <div className="bg-[#191A23] rounded-xl p-5">
                                <h3 className="font-semibold text-red-400 mb-3">
                                    Weaknesses
                                </h3>
                                {(report.weaknesses || []).map((item, i) => (
                                    <p key={i} className="text-sm text-gray-300 mb-2">
                                        • {item}
                                    </p>
                                ))}
                            </div>
                        </div>

                        <div className="bg-[#191A23] rounded-xl p-5 mt-4">
                            <h3 className="font-semibold mb-3">
                                AI Summary
                            </h3>
                            <p className="text-sm text-gray-300 leading-7">
                                {report.summary || "No summary available."}
                            </p>
                        </div>

                        <div className="bg-[#191A23] rounded-xl p-5 mt-4">
                            <h3 className="font-semibold mb-3">
                                Recommendations
                            </h3>
                            {(report.recommendations || []).map((item, i) => (
                                <p key={i} className="text-sm text-gray-300 mb-2">
                                    • {item}
                                </p>
                            ))}
                        </div>

                        <button
                            onClick={() => navigate("/dashboard")}
                            className="w-full mt-7 bg-white text-black rounded-xl py-3.5 font-semibold"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-[36%_64%]">

                        {/* LEFT PANEL */}
                        <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 gap-3">

                            <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                                <video
                                    ref={aiVideoRef}
                                    src={videoSource}
                                    muted
                                    playsInline
                                    loop
                                    preload="auto"
                                    className={`w-full h-full object-cover transition-opacity ${
                                        phase === "reading" ? "opacity-100" : "opacity-40"
                                    }`}
                                />

                                {phase === "reading" && (
                                    <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/60 rounded-full px-3 py-1.5">
                                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                        <span className="text-xs">AI Speaking</span>
                                    </div>
                                )}

                                {phase === "answering" && (
                                    <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/60 rounded-full px-3 py-1.5">
                                        <span className={`w-2 h-2 rounded-full ${listening ? "bg-red-500 animate-pulse" : "bg-gray-400"}`} />
                                        <span className="text-xs">
                                            {listening ? "Listening to you..." : "Your turn"}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="min-h-[45px] flex items-center">
                                <AnimatePresence>
                                    {feedback?.feedback && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="w-full bg-white/5 rounded-xl p-3"
                                        >
                                            <p className="text-xs text-gray-300">
                                                {feedback.feedback}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Candidate camera */}
                            <div className="relative rounded-xl overflow-hidden bg-[#191A23] aspect-video flex items-center justify-center">
                                {cameraOn ? (
                                    <video
                                        ref={userVideoRef}
                                        autoPlay
                                        muted
                                        playsInline
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="text-center">
                                        <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                                            {user?.name?.charAt(0) || "U"}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-3">
                                            {user?.name || "Candidate"}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Controls */}
                            <div className="flex justify-center gap-3 py-2">
                                <button
                                    type="button"
                                    onClick={toggleMic}
                                    className={`p-3.5 rounded-xl ${
                                        !micOn
                                            ? "bg-red-600"
                                            : listening
                                                ? "bg-green-600 animate-pulse"
                                                : "bg-[#252630]"
                                    }`}
                                    title="Microphone"
                                >
                                    {micOn ? <FiMic /> : <FiMicOff />}
                                </button>

                                <button
                                    type="button"
                                    onClick={toggleCamera}
                                    className="p-3.5 rounded-xl bg-[#252630]"
                                    title="Camera"
                                >
                                    {cameraOn ? <FiVideo /> : <FiVideoOff />}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setCodeOpen(true)}
                                    className="p-3.5 rounded-xl bg-[#252630]"
                                    title="Code Editor"
                                >
                                    <FiCode />
                                </button>
                            </div>

                            <p className="text-center text-[11px] text-gray-500">
                                Write code and add it to your answer.
                            </p>
                        </div>

                        {/* RIGHT PANEL */}
                        <div className="p-4 sm:p-6 flex flex-col">

                            <div className="flex justify-between items-center gap-3 mb-6">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold">
                                        AI Interview
                                    </h1>
                                    <p className="text-xs text-gray-500 mt-1 capitalize">
                                        {interview?.type} · {question.difficulty || "easy"}
                                    </p>
                                </div>

                                <div className={`w-16 h-16 shrink-0 rounded-full border-4 flex items-center justify-center font-semibold ${
                                    timeLeft <= 10
                                        ? "border-red-500 text-red-400"
                                        : "border-white text-white"
                                }`}>
                                    {formatTime(timeLeft)}
                                </div>
                            </div>

                            {/* Question */}
                            <div className="bg-[#181922] border border-white/5 rounded-xl p-5 mb-5">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 rounded-lg bg-white text-black">
                                        <FiMessageSquare />
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        Question {currentIndex + 1}
                                    </span>
                                </div>

                                <p className="text-sm sm:text-base leading-7">
                                    {question.question}
                                </p>
                            </div>

                            {/* Progress */}
                            <div className="mb-5">
                                <div className="flex justify-between text-xs text-gray-500 mb-2">
                                    <span>Progress</span>
                                    <span>
                                        {currentIndex + 1}/{questions.length}
                                    </span>
                                </div>

                                <div className="h-1.5 rounded-full bg-[#292A34] overflow-hidden">
                                    <motion.div
                                        className="h-full bg-white rounded-full"
                                        animate={{
                                            width: `${
                                                ((currentIndex + 1) / questions.length) * 100
                                            }%`
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Answer */}
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm text-gray-300">
                                    Your Answer
                                </label>

                                <button
                                    onClick={() => setCodeOpen(true)}
                                    className="flex items-center gap-2 text-xs text-green-400"
                                >
                                    <FiCode /> Write Code
                                </button>
                            </div>

                            <textarea
                                value={answer}
                                onChange={e => updateAnswer(e.target.value)}
                                disabled={phase !== "answering"}
                                placeholder={
                                    phase === "reading"
                                        ? "AI is reading the question... your mic will turn on automatically."
                                        : "Speak or type your answer here..."
                                }
                                className="w-full min-h-[155px] resize-y bg-[#171820] border border-white/10 rounded-xl p-4 text-sm text-white outline-none focus:border-white/40 placeholder:text-gray-600"
                            />

                            {interim && (
                                <p className="mt-2 text-xs text-gray-500 italic">
                                    {interim}
                                </p>
                            )}

                            {answer.includes("[Code Solution") && (
                                <p className="mt-2 text-xs text-green-400 flex items-center gap-2">
                                    <FiCheck />
                                    Code solution attached.
                                </p>
                            )}

                            {error && (
                                <p className="text-xs text-red-400 mt-3">
                                    {error}
                                </p>
                            )}

                            {/* Feedback */}
                            {feedback && (
                                <div className="mt-4 bg-[#062019] border border-green-900 rounded-xl p-4">
                                    <p className="text-xs text-green-400 font-semibold mb-2">
                                        AI FEEDBACK
                                    </p>

                                    <p className="text-sm text-gray-300">
                                        {feedback.feedback ||
                                            feedback.message ||
                                            "Your answer has been evaluated."}
                                    </p>

                                    {feedback.score !== undefined && (
                                        <p className="mt-2 text-sm text-green-400">
                                            Score: {feedback.score}
                                        </p>
                                    )}

                                    {feedback.improvements?.length > 0 && (
                                        <div className="mt-3">
                                            <p className="text-xs text-gray-400 mb-2">
                                                Areas to improve
                                            </p>
                                            {feedback.improvements.map((item, i) => (
                                                <p key={i} className="text-xs text-gray-300 mb-1">
                                                    • {item}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Footer */}
                            <div className="mt-auto pt-5">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">

                                    <p className="text-xs text-gray-500">
                                        {phase === "reading"
                                            ? "AI is reading the question..."
                                            : phase === "feedback"
                                                ? "Next question starts automatically..."
                                                : "Auto-submits when timer ends · Ctrl + Enter to submit"}
                                    </p>

                                    {!feedback ? (
                                        <button
                                            onClick={() => handleSubmit(false)}
                                            disabled={
                                                phase !== "answering" ||
                                                (!answer.trim() && timeLeft > 0)
                                            }
                                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40"
                                        >
                                            {phase === "submitting" ? "Evaluating..." : "Submit Answer"}
                                            {phase !== "submitting" && <FiSend />}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleNextQuestion}
                                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold flex items-center justify-center gap-2"
                                        >
                                            Next Question <FiArrowRight />
                                        </button>
                                    )}

                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>

            {/* CODE EDITOR MODAL */}
            <AnimatePresence>
                {codeOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setCodeOpen(false)}
                        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-5xl h-[85vh] bg-[#15161D] border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
                        >
                            {/* Header */}
                            <div className="flex justify-between items-center px-4 py-3 bg-[#1D1E27] border-b border-white/10">
                                <div className="flex items-center gap-3">
                                    <FiCode className="text-green-400 text-xl" />
                                    <div>
                                        <h2 className="text-sm font-semibold">
                                            Code Editor
                                        </h2>
                                        <p className="text-[10px] text-gray-500">
                                            Write your solution here
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setCodeOpen(false)}
                                    className="p-2 rounded-lg hover:bg-white/10"
                                >
                                    <FiX />
                                </button>
                            </div>

                            {/* Toolbar */}
                            <div className="flex justify-between items-center px-4 py-3 bg-[#111219] border-b border-white/10">
                                <select
                                    value={language}
                                    onChange={e => setLanguage(e.target.value)}
                                    className="bg-[#252630] text-sm text-white rounded-lg px-3 py-2 outline-none"
                                >
                                    <option value="javascript">JavaScript</option>
                                    <option value="typescript">TypeScript</option>
                                    <option value="python">Python</option>
                                    <option value="java">Java</option>
                                    <option value="cpp">C++</option>
                                    <option value="c">C</option>
                                    <option value="html">HTML</option>
                                    <option value="css">CSS</option>
                                    <option value="json">JSON</option>
                                </select>

                                <button
                                    onClick={copyCode}
                                    className="flex items-center gap-2 text-xs text-gray-400 hover:text-white"
                                >
                                    <FiCopy /> Copy Code
                                </button>
                            </div>

                            {/* Monaco */}
                            <div className="flex-1 min-h-0">
                                <Editor
                                    height="100%"
                                    language={language}
                                    theme="vs-dark"
                                    value={code}
                                    onChange={value => setCode(value || "")}
                                    options={{
                                        fontSize: 14,
                                        minimap: { enabled: false },
                                        automaticLayout: true,
                                        wordWrap: "on",
                                        scrollBeyondLastLine: false,
                                        padding: { top: 16 },
                                        tabSize: 2,
                                        lineNumbers: "on",
                                        roundedSelection: true,
                                        cursorBlinking: "smooth",
                                        smoothScrolling: true
                                    }}
                                />
                            </div>

                            {/* Footer */}
                            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 py-3 bg-[#1D1E27] border-t border-white/10">
                                <p className="text-xs text-gray-500">
                                    {language.toUpperCase()} · Add your code to the interview answer.
                                </p>

                                <div className="flex gap-2 w-full sm:w-auto">
                                    <button
                                        onClick={() => setCodeOpen(false)}
                                        className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-[#30313C] text-sm"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={addCodeToAnswer}
                                        className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold flex items-center justify-center gap-2"
                                    >
                                        <FiCheck />
                                        Add To Answer
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Step2interview;
