
import React from "react";
import Step2interview from "../components/interview/Step2interview.jsx";

const InterviewPage = ({ user, setUser }) => {
    return (
        <Step2interview
            user={user}
            setUser={setUser}
        />
    );
};

export default InterviewPage;
