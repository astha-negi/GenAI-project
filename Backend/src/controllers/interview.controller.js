const pdfParse = require('pdf-parse');
const generateInterviewReport = require('../services/ai.service');
const interviewReportModel = require('../models/interviewReport.model');


// ✅ NORMALIZER FUNCTION (VERY IMPORTANT)
function normalizeAIResponse(data) {
    return {
        matchScore: data.matchScore || 70,

        technicalQuestions: (data.technicalQuestions || []).map(q =>
            typeof q === "string"
                ? { question: q, intention: "Evaluate concept", answer: "Explain clearly" }
                : q
        ),

        behaviouralQuestions: (data.behaviouralQuestions || []).map(q =>
            typeof q === "string"
                ? { question: q, intention: "Assess behavior", answer: "Use STAR method" }
                : q
        ),

        skillGaps: (data.skillGaps || []).map(s =>
            typeof s === "string"
                ? { skill: s, severity: "medium" }
                : s
        ),

        preparationPlan: (data.preparationPlan || []).map((p, i) => ({
            day: typeof p.day === "number" ? p.day : i + 1,
            focus: p.focus || "General Preparation",
            tasks: p.tasks || ["Revise concepts"]
        }))
    };
}


// ✅ CONTROLLER
async function generateInterviewReportController(req, res) {
    try {
        const { selfDescription, jobDescription } = req.body;

        let resumeText = "";

        // 🔥 SAFE PDF PARSING (handles bad PDFs)
        try {
            if (req.file) {
                const data = await pdfParse(req.file.buffer);
                resumeText = data.text;
            }
        } catch (err) {
            console.error("PDF parse failed:", err.message);
            resumeText = "";
        }

        // ✅ fallback if empty or bad PDF
        if (!resumeText || resumeText.trim().length < 20) {
            resumeText = "Basic resume: Backend developer with Node.js, Express, MongoDB skills.";
        }

        // 🔥 CALL AI
        const aiRaw = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        });

        // 🔥 NORMALIZE AI OUTPUT
        const aiData = normalizeAIResponse(aiRaw);

        // 🔥 SAVE TO DB
        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...aiData
        });

        res.status(201).json({
            message: "Interview report generated successfully",
            interviewReport
        });

    } catch (err) {
        console.error('Controller Error:', err);

        res.status(500).json({
            message: 'Failed to generate interview report',
            error: err.message
        });
    }
}

module.exports = { generateInterviewReportController };