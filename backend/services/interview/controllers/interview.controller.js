import graph from "../graph/graph.js";
import Interview from "../models/interview.model.js";
import { summaryAgent } from "../agents/summary.agent.js";
import { safeMessage } from "../utils/safeError.js"

export const startInterview = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]
        const {
            type,
            role,
            useResume = false,
            resume = {}, } = req.body;

        if (!type || !role) {
    return res.status(400).json({
        success: false,
        message: "Interview type and role are required"
    });
}

        const result = await graph.invoke({
            action: "start",
            role,
            type,
            useResume,
            resume
     } )

     const questions = result.questions;

     if (!questions || questions.length === 0) {
        return res.status(500).json({
            success: false,
            message: "failed to generate interview questions"
     });
     }

    const interview = await Interview.create({
        userId,
        role,
        type,
        useResume,
        questions,
        currentQuestion: 0,
        status: "in-progress",

    })

    return res.status(200).json({
        success: true,
        interviewId: interview._id,
        currentQuestion: 0,
        totalQuestions: interview.questions.length,
        question: interview.questions[0]
    })
}
     catch (error) {
        return res.status(500).json({
            success: false,
            message : safeMessage(error),
        })
}
}

export const submitAnswer = async (req, res) =>{
    try {
        const userId = req.headers["x-user-id"]
        const {interviewId , answer} = req.body

        if (!interviewId || !answer?.trim()) {
    return res.status(400).json({
        success: false,
        message: "Interview ID and answer are required"
    });
}
        const interview = await Interview.findOne({
            _id: interviewId,
            userId,
        })

        if(!interview){
            return res.status(404).json({
                success: false,
                message: "interview not found"
            })
        }


        if(interview.status === "completed"){
            return res.status(400).json({
                success : false,
                message: "interview already completed"
            })
        }

        const index = interview.currentQuestion
        const currentQuestion = interview.questions[index]

        if(!currentQuestion){
            return res.status(400).json({
                success: false,
                message:  "Invalid question index"
            })
        }

        currentQuestion.userAnswer = answer;

        const completed = interview.currentQuestion + 1 >= interview.questions.length;

        const result = await graph.invoke({
            action: "feedback",
            question: currentQuestion.question,
            answer,
            difficulty: currentQuestion.difficulty,
            completed,
            role: interview.role,
            type: interview.type,
            questions: interview.questions,
            
        })

        currentQuestion.feedback = result.feedback;
        interview.currentQuestion++;

        if (completed) {
    interview.status = "completed";

    interview.overallScore = result.report.overallScore;
    interview.summary = result.report.summary;
    interview.strength = result.report.strength || [];

    interview.weaknesses =
        result.report.weaknesses ||
        result.report.weakness ||
        [];

    interview.recommendations =
        result.report.recommendations || [];

    await interview.save();

    return res.status(200).json({
        success: true,
        completed: true,
        interview
    });
}

       await interview.save()

       return res.status(200).json({
        success: true,
        completed: false,
        currentQuestion:  interview.currentQuestion,
        question: interview.questions[
            interview.currentQuestion
        ],
        feedback: result.feedback,
       })

    } catch (error) {
         console.log(error)
         return res.status(500).json({
            success: false,
            message: safeMessage(error)
         })
    }
}


export const getinterview = async (req, res) =>{
    try {
        const userId = req.headers["x-user-id"]
        const {id} = req.params

        const interview = await Interview.findOne({
            _id: id,
            userId,
        })

         if(!interview){
            return res.status(404).json({
                success: false,
                message: "interview not found"
            })
        }
        res.status(200).json({
            status : true,
            interview,
        })

    } catch (error) {
         console.log(error)
         return res.status(500).json({
            success: false,
            message: safeMessage(error)
         })
    }
}

export const getAllInterviews = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]

        const interviews = await Interview.find({ userId })
            .sort({ createdAt: -1 })
            .lean()

        return res.status(200).json({
            success: true,
            interviews,
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: safeMessage(error)
        })
    }
}


// End the interview early and build the report from the questions answered so far
export const endInterview = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];
        const { interviewId } = req.body;

        const interview = await Interview.findOne({ _id: interviewId, userId });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "interview not found"
            });
        }

        // already finished: just return it
        if (interview.status === "completed") {
            return res.status(200).json({ success: true, completed: true, interview });
        }

        const answered = interview.questions.filter(
            q => q.userAnswer && q.feedback
        );

        if (answered.length === 0) {
            interview.overallScore = 0;
            interview.summary =
                "The interview was ended before any question was answered, so there is nothing to evaluate.";
            interview.strength = [];
            interview.weaknesses = ["No questions were answered."];
            interview.recommendations = [
                "Take the interview again and answer each question within the time limit."
            ];
        } else {
            const report = await summaryAgent({
                role: interview.role,
                type: interview.type,
                questions: answered
            });

            interview.overallScore = report.overallScore;
            interview.summary = report.summary;
            interview.strength = report.strength || report.strengths || [];
            interview.weaknesses = report.weaknesses || report.weakness || [];
            interview.recommendations = report.recommendations || [];
        }

        interview.status = "completed";
        await interview.save();

        return res.status(200).json({ success: true, completed: true, interview });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: safeMessage(error) });
    }
};
