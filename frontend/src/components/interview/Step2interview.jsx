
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
    FiCopy,
    FiArrowLeft,
    FiPower
} from "react-icons/fi";

import maleVideo from "../../assets/male-ai.mp4";
import femaleVideo from "../../assets/female-ai.mp4";

import {
    getInterview,
    submitInterviewAnswer,
    endInterviewApi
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

// ---- Speech tracking: lets the UI know when the AI is talking ----
let speechGen = 0;
let activeSpeech = 0;
const speechListeners = new Set();

const notifySpeech = () => {
    speechListeners.forEach(fn => fn(activeSpeech > 0));
};

const cancelSpeech = () => {
    speechGen++;
    activeSpeech = 0;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    notifySpeech();
};

// Queue a sentence to be spoken (does not cancel what is already speaking)
const speakQueued = (text, gender, onEnd) => {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return false;

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(gender);

    if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
    } else {
        utterance.lang = "en-US";
    }

    utterance.rate = 0.95;
    utterance.pitch = gender === "female" ? 1.1 : 0.9;

    const gen = speechGen;
    let started = false;

    // video follows the REAL audio start, not the moment we queue the text
    utterance.onstart = () => {
        if (gen !== speechGen) return;
        started = true;
        activeSpeech++;
        notifySpeech();
    };

    const settle = () => {
        if (gen !== speechGen || !started) return;
        started = false;
        activeSpeech = Math.max(0, activeSpeech - 1);
        notifySpeech();
    };

    utterance.onend = () => {
        settle();
        onEnd?.();
    };
    utterance.onerror = () => {
        settle();
        onEnd?.();
    };

    synth.speak(utterance);
    return true;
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

    const [loadingPage, setLoadingPage] = useState(
        !initialInterview?.questions?.length
    );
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
    const [aiSpeaking, setAiSpeaking] = useState(false);
    const [phase, setPhase] = useState("reading");
    const [listening, setListening] = useState(false);
    const [interim, setInterim] = useState("");

    const phaseRef = useRef("reading");
    const deadlineRef = useRef(null);
    const deadlineKey = () => `fai_dl_${interview?._id}_${currentIndex}`;
    const answerKey = () => `fai_ans_${interview?._id}_${currentIndex}`;
    const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
    const lsDel = k => { try { localStorage.removeItem(k); } catch { /* ignore */ } };
    const answerRef = useRef("");
    const interimRef = useRef("");
    const micOnRef = useRef(true);
    const recognitionRef = useRef(null);
    const wantListeningRef = useRef(false);
    const submittingRef = useRef(false);
    const handleSubmitRef = useRef(() => {});
    const handleNextRef = useRef(() => {});
    const pendingReportRef = useRef(null);
    const finishFeedbackRef = useRef(() => {});
    const [totalTime, setTotalTime] = useState(60);
    const [hasPendingReport, setHasPendingReport] = useState(false);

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
        speechListeners.add(setAiSpeaking);
        return () => speechListeners.delete(setAiSpeaking);
    }, []);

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
        setTotalTime(question.timer || 60);
        setTimerActive(false);
        submittingRef.current = false;
        pendingReportRef.current = null;
        setHasPendingReport(false);

        stopListening();
        stopCamera();

        // ---- Page was refreshed while this question was already running ----
        // Continue from the REAL remaining time (no re-reading, no timer reset).
        const savedDeadline = Number(lsGet(deadlineKey()));
        deadlineRef.current = null;
        if (savedDeadline) {
            const total = question.timer || 60;
            deadlineRef.current = savedDeadline;
            const remaining = Math.max(
                0,
                Math.min(total, Math.ceil((savedDeadline - Date.now()) / 1000))
            );
            const savedAnswer = lsGet(answerKey());
            if (savedAnswer) updateAnswer(savedAnswer);
            setTimeLeft(remaining);
            changePhase("answering");
            setTimerActive(true);
            if (micOnRef.current && remaining > 0) startListening();
            return () => { cancelSpeech(); };
        }

        changePhase("reading");

        // Reading finished -> AI video off, mic on, timer starts
        const finishReading = () => {
            if (finished) return;
            finished = true;
            clearTimeout(startTimer);
            clearTimeout(fallbackTimer);

            const total = question.timer || 60;
            deadlineRef.current = Date.now() + total * 1000;
            lsSet(deadlineKey(), String(deadlineRef.current));

            changePhase("answering");
            setTimerActive(true);

            if (micOnRef.current) startListening();
        };

        const text = question.question || "";
        const synth = window.speechSynthesis;
        const estimatedMs =
            Math.max(3000, text.split(/\s+/).length * 600) + 1500;

        // stop anything still being spoken (only if needed - avoids start delay)
        if (synth && (synth.speaking || synth.pending)) {
            cancelSpeech();
        }

        const speak = () => {
            if (finished) return;

            const ok = speakQueued(text, voiceGender, finishReading);

            if (!ok) {
                fallbackTimer = setTimeout(finishReading, estimatedMs);
                return;
            }

            // If the browser blocks speech (no user gesture), don't hang
            startTimer = setTimeout(() => {
                if (!synth.speaking) {
                    fallbackTimer = setTimeout(finishReading, estimatedMs);
                }
            }, 2500);
        };

        if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
            fallbackTimer = setTimeout(finishReading, estimatedMs);
        } else if (synth.getVoices().length) {
            speak(); // start immediately
        } else {
            // voices not loaded yet: wait briefly, but never more than 300ms
            let spoke = false;
            const once = () => {
                if (spoke) return;
                spoke = true;
                synth.removeEventListener("voiceschanged", once);
                speak();
            };
            synth.addEventListener("voiceschanged", once);
            setTimeout(once, 300);
        }

        return () => {
            finished = true;
            clearTimeout(startTimer);
            clearTimeout(fallbackTimer);
            cancelSpeech();
        };
    }, [currentIndex, interview?._id]);

    // AI video plays only while the AI is speaking and pauses the moment a sentence ends
    useEffect(() => {
        const video = aiVideoRef.current;
        if (!video) return;

        if (aiSpeaking) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    }, [aiSpeaking, loadingPage, report]);

    // ---------- Timer (based on a real deadline, so refresh / background tabs stay accurate) ----------
    useEffect(() => {
        if (phase !== "answering" || !timerActive) return;

        if (!deadlineRef.current) {
            deadlineRef.current = Date.now() + timeLeft * 1000;
        }

        let fired = false;
        const tick = () => {
            const rem = Math.max(
                0,
                Math.ceil((deadlineRef.current - Date.now()) / 1000)
            );
            setTimeLeft(rem);

            if (rem <= 0 && !fired) {
                fired = true;
                clearInterval(timer);
                setTimerActive(false);
                handleSubmitRef.current(true);
            }
        };

        const timer = setInterval(tick, 250);
        tick();

        return () => clearInterval(timer);
    }, [phase, timerActive]);

    // remember the typed answer so a refresh does not lose it
    useEffect(() => {
        if (phase === "answering" && interview?._id) {
            if (answer) lsSet(answerKey(), answer);
        }
    }, [answer, phase]);

    // question submitted -> forget the saved deadline / answer
    useEffect(() => {
        if (phase === "feedback" || phase === "done") {
            lsDel(deadlineKey());
            lsDel(answerKey());
        }
    }, [phase]);

    // Interview finished -> go to the report page
    useEffect(() => {
        if (report?._id) {
            cancelSpeech();
            navigate(`/interview/${report._id}/report`, { replace: true });
        }
    }, [report]);

    // Read feedback aloud -> say "Next question" -> move on
    useEffect(() => {
        if (phase !== "feedback") return;

        let done = false;
        let safetyTimer = null;

        const finish = () => {
            if (done) return;
            done = true;
            clearTimeout(safetyTimer);

            // ignore late events from a cancelled speech
            if (phaseRef.current !== "feedback") return;

            cancelSpeech();

            if (pendingReportRef.current) {
                const finalReport = pendingReportRef.current;
                pendingReportRef.current = null;
                setReport(finalReport);
                changePhase("done");
            } else {
                handleNextRef.current();
            }
        };

        finishFeedbackRef.current = finish;

        const text = (feedback?.feedback || feedback?.message || "")
            .toString()
            .trim();
        const closing = pendingReportRef.current
            ? "That was the last question. Let's look at your report."
            : "Your next question is.";

        // short model answer (read aloud after the feedback) - strip markdown/code symbols
        const ideal = (feedback?.idealAnswer || "")
            .toString()
            .replace(/```[\s\S]*?```/g, " ")
            .replace(/[`*#_>]/g, "")
            .replace(/\s+/g, " ")
            .trim();

        const words = (text + " " + ideal + " " + closing).split(/\s+/).length;
        // safety net in case speech never fires (blocked / unsupported)
        safetyTimer = setTimeout(finish, words * 600 + 6000);

        if (text) {
            speakQueued(text, voiceGender);
        }
        if (ideal) {
            speakQueued("Here is what a good answer looks like.", voiceGender);
            speakQueued(ideal, voiceGender);
        }
        speakQueued(closing, voiceGender, finish);

        return () => {
            done = true;
            clearTimeout(safetyTimer);
        };
    }, [phase]);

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
            cancelSpeech();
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

        if (auto === true) {
            // announce time up (queued, spoken while answer is being evaluated)
            cancelSpeech();
            speakQueued("Time is up.", voiceGender);
        }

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
                setFeedback(
                    result.interview?.questions?.[currentIndex]?.feedback || null
                );
                // show report only after feedback has been read aloud
                pendingReportRef.current = result.interview;
                setHasPendingReport(true);
                changePhase("feedback");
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

    // ---------- Back / End interview ----------
    const [confirmType, setConfirmType] = useState(null); // null | "back" | "end"
    const [ending, setEnding] = useState(false);
    const [endError, setEndError] = useState("");

    const stopEverything = () => {
        cancelSpeech();
        stopListening();
        stopCamera();
        setTimerActive(false);
    };

    const leaveInterview = () => {
        stopEverything();
        setConfirmType(null);
        navigate("/dashboard");
    };

    const endInterviewNow = async () => {
        if (ending || !interview?._id) return;

        setEnding(true);
        setEndError("");

        // block auto-submit / next-question logic while we finish
        submittingRef.current = true;
        stopEverything();

        try {
            const result = await endInterviewApi(interview._id);
            const finalId = result?.interview?._id || interview._id;

            lsDel(deadlineKey());
            lsDel(answerKey());

            navigate(`/interview/${finalId}/report`, { replace: true });
        } catch (err) {
            submittingRef.current = false;
            setEnding(false);
            setEndError(
                err?.response?.data?.message ||
                err.message ||
                "Unable to end the interview."
            );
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

                {report ? null : (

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
                                    disablePictureInPicture
                                    controlsList="nodownload noremoteplayback nofullscreen"
                                    onContextMenu={e => e.preventDefault()}
                                    className="w-full h-full object-cover pointer-events-none"
                                />

                                {aiSpeaking && (
                                    <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/60 rounded-full px-3 py-1.5">
                                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                        <span className="text-xs">AI Speaking</span>
                                    </div>
                                )}

                                {phase === "answering" && !aiSpeaking && (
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
                                        disablePictureInPicture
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

                            <div className="flex justify-between items-center gap-3 mb-4">
                                <button
                                    onClick={() => { setEndError(""); setConfirmType("back"); }}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-gray-300"
                                >
                                    <FiArrowLeft /> Back
                                </button>

                                <button
                                    onClick={() => { setEndError(""); setConfirmType("end"); }}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 hover:bg-red-500/25 text-xs font-semibold text-red-400 disabled:opacity-40"
                                >
                                    <FiPower /> End Interview
                                </button>
                            </div>

                            <div className="flex justify-between items-center gap-3 mb-6">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold">
                                        AI Interview
                                    </h1>
                                    <p className="text-xs text-gray-500 mt-1 capitalize">
                                        {interview?.type} · {question.difficulty || "easy"}
                                    </p>
                                </div>

                                {(() => {
                                    const radius = 28;
                                    const circumference = 2 * Math.PI * radius;
                                    const progress = Math.max(
                                        0,
                                        Math.min(1, timeLeft / (totalTime || 60))
                                    );
                                    const low = timeLeft <= 10;

                                    return (
                                        <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                                            <svg
                                                className="absolute inset-0 -rotate-90"
                                                viewBox="0 0 64 64"
                                            >
                                                <circle
                                                    cx="32"
                                                    cy="32"
                                                    r={radius}
                                                    fill="none"
                                                    stroke="rgba(255,255,255,0.12)"
                                                    strokeWidth="4"
                                                />
                                                <circle
                                                    cx="32"
                                                    cy="32"
                                                    r={radius}
                                                    fill="none"
                                                    stroke={low ? "#ef4444" : "#ffffff"}
                                                    strokeWidth="4"
                                                    strokeLinecap="round"
                                                    strokeDasharray={circumference}
                                                    strokeDashoffset={circumference * (1 - progress)}
                                                    style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
                                                />
                                            </svg>
                                            <span className={`relative text-sm font-semibold ${low ? "text-red-400" : "text-white"}`}>
                                                {formatTime(timeLeft)}
                                            </span>
                                        </div>
                                    );
                                })()}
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

                                    {feedback.idealAnswer && (
                                        <div className="mt-4 bg-[#0B1530] border border-blue-900 rounded-lg p-3">
                                            <p className="text-xs text-blue-400 font-semibold mb-2">
                                                IDEAL ANSWER
                                            </p>
                                            <p className="text-sm text-gray-300 leading-6">
                                                {feedback.idealAnswer}
                                            </p>
                                        </div>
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
                                                ? "AI is reading your feedback and the ideal answer..."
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
                                            onClick={() => finishFeedbackRef.current()}
                                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold flex items-center justify-center gap-2"
                                        >
                                            {hasPendingReport ? "View Report" : "Next Question"} <FiArrowRight />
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

            {/* Back / End confirmation */}
            {confirmType && (
                <div
                    className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => !ending && setConfirmType(null)}
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        className="w-full max-w-md bg-[#15161D] border border-white/10 rounded-2xl p-6 shadow-2xl text-white"
                    >
                        {confirmType === "back" ? (
                            <>
                                <h3 className="text-lg font-bold">Leave the interview?</h3>
                                <p className="text-sm text-gray-400 mt-2 leading-6">
                                    Your interview will <b className="text-white">not</b> end
                                    if you go back. You can continue it later from the
                                    Dashboard, but the timer of the current question keeps
                                    running. To finish and see your report, use
                                    "End Interview".
                                </p>

                                <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
                                    <button
                                        onClick={() => setConfirmType(null)}
                                        className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm"
                                    >
                                        Stay
                                    </button>
                                    <button
                                        onClick={leaveInterview}
                                        className="px-4 py-2.5 rounded-lg bg-white text-black text-sm font-semibold"
                                    >
                                        Leave
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <h3 className="text-lg font-bold">End this interview?</h3>
                                <p className="text-sm text-gray-400 mt-2 leading-6">
                                    The interview will end now and your report will be
                                    generated from the questions you have answered so far.
                                    This cannot be undone.
                                </p>

                                {endError && (
                                    <p className="mt-3 text-sm text-red-400">{endError}</p>
                                )}

                                <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
                                    <button
                                        onClick={() => setConfirmType(null)}
                                        disabled={ending}
                                        className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm disabled:opacity-40"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={endInterviewNow}
                                        disabled={ending}
                                        className="px-4 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-semibold disabled:opacity-60"
                                    >
                                        {ending ? "Generating report..." : "End & View Report"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Step2interview;
