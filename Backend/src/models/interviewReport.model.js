const mongoose= require('mongoose');

/**
 * INTERVIEW SCHEMA-
 * user provides-
 * -job description schema : String
 * -resume text : String
 * - self description : String
 * 
 * ai generate-
 * matchScore: Number,
 * 
 * -technical ques : [
 * {ques: "",
 * intention: "",
 * answer: "",
 * }]
 * 
 * -behavioural ques : [{ques: "",
 * intention: "",
 * answer: "",
 * }]
 * 
 * -skill gaps : [{
 * skill: "",
 * severity: {
 *  type: String,
 *  enum: ["low", "medium", "high"]
 * },
 * }]
 * 
 * -preparation plan : [{
 *  day: Number,
 *  focus: String,
 *  tasks: [String]
 * }] 
 */

const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, "Technical Question is required"]
    }, 
    intention: {
        type: String,
        required: [true, "Intention is required"]
    },
    answer: {
        type: String,
        required: [true, "Answer is required"]
    }
}, {
    _id: false
})

const behaviouralQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, "Behavioral Question is required"]
    }, 
    intention: {
        type: String,
        required: [true, "Intention is required"]
    },
    answer: {
        type: String,
        required: [true, "Answer is required"]
    }
}, {
    _id: false
})

const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [true, "Skill is required"]
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: [true, "Severity is required"]
    }
}, {
    _id: false
})

const preparationPlanSchema = new mongoose.Schema({
    day: {
        type: Number,
        required: [true, "Day is required"]
    },
    focus: {
        type: String,
        required: [true, "Focus is required"]
    },
    tasks: [{
        type: String,
        required: [true, "Tasks are required"]
    }]
}, {
    _id: false
})

const interviewReportSchema = new mongoose.Schema({
    // Define your schema fields here
    jobDescription : {
        type: String,
        required: [true, "Job description is required"]
    }, 
    resume:{
        type: String,
    },
    selfDescription:{
        type: String,
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100
    },
    technicalQuestions : [technicalQuestionSchema],
    behaviouralQuestions : [behaviouralQuestionSchema],
    skillGaps : [skillGapSchema],
    preparationPlan : [preparationPlanSchema],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }
}, {
    timestamps: true
});
const InterviewReportModel = mongoose.model('InterviewReport', interviewReportSchema);
module.exports = InterviewReportModel;