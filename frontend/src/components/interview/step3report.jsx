import React from "react";
import {
    FiArrowLeft,
    FiDownload,
    FiTarget,
    FiTrendingUp,
    FiAward,
    FiCheck,
    FiX,
    FiAlertCircle
} from "react-icons/fi";

const metricsToShow = [
    { key: "score", label: "Score" },
    { key: "clarity", label: "Clarity" },
    { key: "relevance", label: "Relevance" },
    { key: "communication", label: "Communication" }
];

const Card = ({ className = "", children }) => (
    <div className={`bg-[#0F1016] text-white rounded-2xl ${className}`}>
        {children}
    </div>
);

const Step3report = ({ report, user, setUser, onBack }) => {
    if (!report) return null;

    const questions = report.questions || [];
    const strengths = report.strength || report.strengths || [];
    const weaknesses = report.weaknesses || report.weakness || [];
    const recommendations = report.recommendations || [];
    const completed = report.status === "completed";

    const handleDownload = () => window.print();

    return (
        <div className="min-h-screen bg-white flex justify-center px-3 sm:px-6 py-6 sm:py-10 print:p-0">
            <div
                className="w-full max-w-3xl bg-[#F1F4F6] rounded-3xl p-5 sm:p-8 print:rounded-none"
                style={{
                    WebkitPrintColorAdjust: "exact",
                    printColorAdjust: "exact"
                }}
            >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                        {onBack && (
                            <button
                                onClick={onBack}
                                className="print:hidden flex items-center gap-2 bg-black text-white rounded-full px-4 py-1.5 text-xs font-medium mb-4"
                            >
                                <FiArrowLeft /> Back
                            </button>
                        )}

                        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1016]">
                            Interview Report
                        </h1>
                        <p className="text-xs text-gray-500 mt-1">
                            AI Generated Performance Analysis
                            {report.role ? ` · ${report.role}` : ""}
                        </p>

                        <button
                            onClick={handleDownload}
                            className="print:hidden mt-4 flex items-center gap-2 bg-black text-white rounded-lg px-4 py-2 text-xs font-medium"
                        >
                            <FiDownload /> Download PDF
                        </button>
                    </div>

                    <div className="flex items-center gap-2 bg-black text-white rounded-xl px-4 py-2.5 text-sm font-medium self-start">
                        <FiAward />
                        {completed ? "Completed" : "In Progress"}
                    </div>
                </div>

                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                    <Card className="p-5">
                        <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center">
                            <FiTarget />
                        </div>
                        <p className="text-[11px] text-gray-400 mt-6">
                            Overall Score
                        </p>
                        <p className="text-4xl font-bold mt-1">
                            {report.overallScore ?? 0}
                            <span className="text-lg text-gray-500 font-semibold">
                                /100
                            </span>
                        </p>
                    </Card>

                    <Card className="p-5">
                        <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center">
                            <FiTrendingUp />
                        </div>
                        <p className="text-[11px] text-gray-400 mt-6">
                            Questions
                        </p>
                        <p className="text-4xl font-bold mt-1">
                            {questions.length}
                        </p>
                    </Card>

                    <Card className="p-5">
                        <div className="w-9 h-9 rounded-lg bg-white text-black flex items-center justify-center">
                            <FiAward />
                        </div>
                        <p className="text-[11px] text-gray-400 mt-6">
                            Status
                        </p>
                        <p className="text-3xl font-bold mt-1 capitalize">
                            {completed ? "Completed" : "In Progress"}
                        </p>
                    </Card>
                </div>

                {/* Summary */}
                <Card className="p-5 sm:p-6 mt-4">
                    <h2 className="text-base font-semibold mb-3">
                        Interview Summary
                    </h2>
                    <p className="text-xs sm:text-[13px] text-gray-400 leading-6">
                        {report.summary || "No summary available."}
                    </p>
                </Card>

                {/* Strengths / Weaknesses */}
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <Card className="p-5 sm:p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-9 h-9 rounded-lg bg-green-500 text-white flex items-center justify-center">
                                <FiTrendingUp />
                            </div>
                            <h2 className="text-base font-semibold">
                                Strengths
                            </h2>
                        </div>

                        <div className="space-y-2.5">
                            {strengths.length === 0 && (
                                <p className="text-xs text-gray-500">
                                    No strengths recorded.
                                </p>
                            )}
                            {strengths.map((item, i) => (
                                <div
                                    key={i}
                                    className="flex items-start gap-3 bg-green-500/10 border border-green-500/10 rounded-xl p-3"
                                >
                                    <span className="shrink-0 w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-[11px] mt-0.5">
                                        <FiCheck />
                                    </span>
                                    <p className="text-xs text-gray-200 leading-5">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-5 sm:p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-9 h-9 rounded-lg bg-red-500 text-white flex items-center justify-center">
                                <FiX />
                            </div>
                            <h2 className="text-base font-semibold">
                                Areas to Improve
                            </h2>
                        </div>

                        <div className="space-y-2.5">
                            {weaknesses.length === 0 && (
                                <p className="text-xs text-gray-500">
                                    No weaknesses recorded.
                                </p>
                            )}
                            {weaknesses.map((item, i) => (
                                <div
                                    key={i}
                                    className="flex items-start gap-3 bg-red-500/10 border border-red-500/10 rounded-xl p-3"
                                >
                                    <span className="shrink-0 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[11px] mt-0.5 font-bold">
                                        !
                                    </span>
                                    <p className="text-xs text-gray-200 leading-5">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Recommendations */}
                {recommendations.length > 0 && (
                    <Card className="p-5 sm:p-6 mt-4">
                        <h2 className="text-base font-semibold mb-4">
                            Recommendations
                        </h2>

                        <div className="space-y-2.5">
                            {recommendations.map((item, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-4 bg-white/[0.04] border border-white/5 rounded-xl px-4 py-3.5"
                                >
                                    <span className="shrink-0 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-[11px] font-semibold">
                                        {i + 1}
                                    </span>
                                    <p className="text-xs text-gray-200 leading-5">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Question wise analysis */}
                <h2 className="text-lg font-bold text-[#0F1016] mt-8 mb-4">
                    Question Wise Analysis
                </h2>

                <div className="space-y-4">
                    {questions.map((q, index) => {
                        const fb = q.feedback || {};

                        return (
                            <Card
                                key={index}
                                className="p-5 sm:p-6 break-inside-avoid"
                            >
                                <p className="text-[10px] tracking-widest text-gray-500 uppercase">
                                    Question {index + 1}
                                </p>
                                <h3 className="text-sm sm:text-[15px] font-semibold mt-2 leading-6">
                                    {q.question}
                                </h3>

                                <p className="text-[10px] tracking-widest text-gray-500 uppercase mt-5">
                                    Your Answer
                                </p>
                                <p className="text-xs sm:text-[13px] text-gray-300 leading-6 mt-2 whitespace-pre-wrap break-words">
                                    {q.userAnswer || "No answer provided."}
                                </p>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                                    {metricsToShow.map(({ key, label }) => (
                                        <div
                                            key={key}
                                            className="bg-white/[0.04] rounded-xl px-4 py-3"
                                        >
                                            <p className="text-[10px] text-gray-500">
                                                {label}
                                            </p>
                                            <p className="text-xl font-bold mt-1">
                                                {fb[key] ?? 0}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {fb.feedback && (
                                    <div className="mt-5 bg-green-500/10 border border-green-500/15 rounded-xl p-4">
                                        <p className="text-[10px] tracking-widest text-green-400 font-semibold uppercase mb-2">
                                            AI Feedback
                                        </p>
                                        <p className="text-xs sm:text-[13px] text-gray-300 leading-6">
                                            {fb.feedback}
                                        </p>
                                    </div>
                                )}

                                {fb.idealAnswer && (
                                    <div className="mt-5 bg-blue-500/10 border border-blue-500/15 rounded-xl p-4">
                                        <p className="text-[10px] tracking-widest text-blue-400 font-semibold uppercase mb-2">
                                            Ideal Answer
                                        </p>
                                        <p className="text-xs sm:text-[13px] text-gray-300 leading-6">
                                            {fb.idealAnswer}
                                        </p>
                                    </div>
                                )}

                                {fb.improvements?.length > 0 && (
                                    <div className="mt-5">
                                        <p className="text-xs font-semibold mb-3">
                                            Suggested Improvements
                                        </p>

                                        <div className="space-y-2">
                                            {fb.improvements.map((item, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center gap-2 bg-white/[0.04] border border-white/5 rounded-xl px-4 py-3 text-xs text-gray-300"
                                                >
                                                    <FiAlertCircle className="text-red-400 shrink-0" />
                                                    {item}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Step3report;
