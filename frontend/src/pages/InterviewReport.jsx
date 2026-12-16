import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";


import { getInterview } from "../../apis/interview.api.js";
import Step3report from './../components/interview/Step3report';

const InterviewReport = ({ user, setUser }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
                        response.message || "Unable to load report."
                    );
                }

                // report only exists after the interview is finished
                if (data.status !== "completed") {
                    navigate(`/interview/${id}`, { replace: true });
                    return;
                }

                if (!cancelled) setReport(data);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load report."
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
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm text-gray-500">
                        Preparing your report...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-5">
                <div className="max-w-md text-center">
                    <h2 className="text-xl font-bold mb-3">
                        Report unavailable
                    </h2>
                    <p className="text-sm text-red-500">{error}</p>
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="mt-5 px-6 py-3 bg-black text-white rounded-xl"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <Step3report
            report={report}
            user={user}
            setUser={setUser}
            onBack={() => navigate("/dashboard")}
        />
    );
};

export default InterviewReport;
