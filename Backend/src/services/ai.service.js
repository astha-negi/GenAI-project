const { GoogleGenAI }= require ("@google/genai");
const { z }= require ("zod");
const {zodToJsonSchema } = require("zod-to-json-schema");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job description"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question that can be asked in interview"),
        intention: z.string().describe("The intention of the interviewer behind asking that question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take, etc.")
    })).describe("List of technical questions that can be asked in interview, along with their intention and how to answer them"),
    behaviouralQuestions: z.array(z.object({
        question: z.string().describe("The behavioural question that can be asked in interview"),
        intention: z.string().describe("The intention of the interviewer behind asking that question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take, etc.")
    })).describe("List of behavioural questions that can be asked in interview, along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill that the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("The severity of the skill gap, i.e. how important it is for the role")
    })).describe("List of skill gaps in the candidate's profile, along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day of the week for the preparation action"),
        focus: z.string().describe("The focus area for the preparation action"),
        tasks: z.array(z.string()).describe("List of tasks to be done for the preparation action")
    })).describe("A day-wise preparation plan for the candidate  to prepare for the interview, with focus areas and tasks to be done each day")
});

async function generateInterviewReport({ resume, selfDescription, jobDescription }, retries = 2) {
    const prompt = `
You are an expert technical interviewer.

Analyze the candidate based on:

====================
JOB DESCRIPTION:
${jobDescription}

RESUME:
${resume}

SELF DESCRIPTION:
${selfDescription}
====================

Generate a COMPLETE and DETAILED interview report in STRICT JSON format with the following structure:

{
  "matchScore": number (0-100),

  "technicalQuestions": [
    {
      "question": string,
      "intention": string,
      "answer": string
    }
  ],

  "behaviouralQuestions": [
    {
      "question": string,
      "intention": string,
      "answer": string
    }
  ],

  "skillGaps": [
    {
      "skill": string,
      "severity": "low" | "medium" | "high"
    }
  ],

  "preparationPlan": [
    {
      "day": number (1-5),
      "focus": string,
      "tasks": [string]
    }
  ]
}

IMPORTANT RULES:
- matchScore must be between 0 and 100
- Generate EXACTLY:
  - 5 technical questions
  - 3 behavioural questions
  - at least 3 skill gaps
  - 5-day preparation plan
- Each answer should be detailed and helpful
- Do NOT leave any field empty
- Do NOT add extra fields
- Return ONLY valid JSON (no text, no explanation)
`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(interviewReportSchema),

            }
        })
        const parsed = JSON.parse(response.text);

    // VALIDATION CHECK
    if (!parsed.technicalQuestions || typeof parsed.technicalQuestions[0] === "string") {
        throw new Error("Invalid AI response format");
    }

    return parsed;
    } 

module.exports = generateInterviewReport;