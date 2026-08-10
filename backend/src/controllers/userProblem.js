const { submitBatch, getLangId, submitToken } = require("../utils/problemUtility")
const Problem = require('../models/problem')
const User = require('../models/user')
const Submission = require('../models/submission')

const createProblem = async (req, res) => {
    const { title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution, problemCreator } = req.body

    try {
        for (const { language, completeCode } of referenceSolution) {
            const languageId = getLangId(language)
            const submission = visibleTestCases.map((testcase) => ({
                source_code: completeCode,
                language_id: languageId,
                stdin: testcase.input,
                expected_output: testcase.output
            }))
            const submitResult = await submitBatch(submission)

            const resultToken = submitResult.map(value => value.token)

            const testResult = await submitToken(resultToken)

            for (const test of testResult) {
                for (const test of testResult) {
                    if (test.status.id !== 3) {
                        return res.status(400).json(test);
                    }
                }
            }
        }
        const problem = await Problem.create({ ...req.body, problemCreator: req.result._id })
        res.status(201).send("Problem Saved Successfully")

    } catch (err) {
        res.status(400).send(err.message)
    }
}

const updateProblem = async (req, res) => {
    const { title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution, problemCreator } = req.body
    const { id } = req.params
    try {
        if (!id) {
            return res.status(400).send("Missing ID Field");
        }

        const dsaProblem = await Problem.findById(id);
        if (!dsaProblem) {
            return res.status(404).send("ID is not persent in server");
        }

        for (const { language, completeCode } of referenceSolution) {
            const languageId = getLangId(language)
            const submission = visibleTestCases.map((testcase) => ({
                source_code: completeCode,
                language_id: languageId,
                stdin: testcase.input,
                expected_output: testcase.output
            }))
            const submitResult = await submitBatch(submission)

            const resultToken = submitResult.map(value => value.token)

            const testResult = await submitToken(resultToken)

                for (const test of testResult) {
                    if (test.status.id !== 3) {
                        return res.status(400).json(test);
                    }
                }
        }

        const newProblem = await Problem.findByIdAndUpdate(id, { ...req.body }, { runValidators: true, new: true })

        res.status(200).send(newProblem)

    } catch (err) {
        res.status(500).send("Error: " + err);
    }
}

const deleteProblem = async (req, res) => {
    const { id } = req.params
    try {
        if (!id)
            return res.status(400).send("ID is Missing")

        const deletedProblem = await Problem.findByIdAndDelete(id)

        if (!deletedProblem)
            return res.status(404).send("Problem is Missing");

        res.status(200).send("Successfully Deleted")
    } catch (err) {
        res.status(500).send("Error: " + err)
    }
}

const getProblemById = async (req, res) => {
    const { id } = req.params;
    try {
        if (!id)
            return res.status(400).send("ID is Missing");

        const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution')
        if (!getProblem)
            return res.status(404).send("Problem is Missing");

        res.status(200).send(getProblem);
    }
    catch (err) {
        res.status(500).send("Error: " + err);
    }
}

const getAllProblems = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const skip = (page - 1) * limit;

        const problems = await Problem.find().select('_id title difficulty tags').skip(skip).limit(limit);

        res.status(200).send(problems);
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
}

const getSolvedProblems = async (req, res) => {
    try {
        const userId = req.result._id;
        const user = await User.findById(userId).populate({
            path: "problemSolved",
            select: "_id title difficulty tags"
        });
        res.status(200).send(user.problemSolved)
    }
    catch (err) {
        res.status(500).send("Server Error")
    }
}

const submittedProblems = async (req, res) => {
    try {
        const userId = req.result._id;
        const problemId = req.params.id;
        const ans = await Submission.find({ userId, problemId });
        if (ans.length == 0)
            res.status(200).send("No Submission is persent");

        res.status(200).send(ans);

    }
    catch (err) {
        res.status(500).send(err.message)
    }
}

const getProblemForAdmin = async (req, res) => {
    const { id } = req.params;

    const problem = await Problem.findById(id);

    if (!problem) {
        return res.status(404).json({
            message: "Problem not found"
        });
    }

    res.json(problem);
};

module.exports = { getProblemForAdmin, createProblem, updateProblem, deleteProblem, getProblemById, getAllProblems, getSolvedProblems, submittedProblems }