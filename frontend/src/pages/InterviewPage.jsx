import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Step2interview from "../components/interview/Step2interview.jsx";
import InterviewInstructions from "../components/interview/InterviewInstructions.jsx";
import { getInterview } from "../../apis/interview.api.js";

const InterviewPage = ({ user, setUser }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [interview, setInterview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [started, setStarted] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getInterview(id);
                const data = response.interview;

                if (!data) {
                    throw new Error(
                        response.message || "Unable to load interview."
                    );
                }

                if (cancelled) return;

                // finished interview -> show report instead
                if (data.status === "completed") {
                    navigate(`/interview/${id}/report`, { replace: true });
                    return;
                }

                setInterview(data);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load interview."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080910] flex items-center justify-center text-white">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm text-gray-400">
                        Loading interview...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !interview) {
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

    if (!started) {
        return (
            <InterviewInstructions
                interview={interview}
                onStart={() => setStarted(true)}
                onBack={() => navigate("/dashboard")}
            />
        );
    }

    return (
        <Step2interview
            user={user}
            setUser={setUser}
            interviewData={interview}
        />
    );
};

export default InterviewPage;
