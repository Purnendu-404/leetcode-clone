const Problem = require('../models/problem')
const Submission = require('../models/submission')
const { getLangId, submitBatch, submitToken } = require('../utils/problemUtility')

const submitCode = async (req, res) => {
    try {
        const userId = req.result._id
        const problemId = req.params.id

        const { code, language } = req.body

        if (!userId || !code || !problemId || !language)
            return res.status(400).send("Some field missing");

        const problem = await Problem.findById(problemId)

        const submittedResult = await Submission.create({
            userId,
            problemId,
            code,
            language,
            status: 'pending',
            testCasesTotal: problem.hiddenTestCases.length
        })

        const languageId = getLangId(language)
        const submission = problem.hiddenTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output
        }))

        const submitResult = await submitBatch(submission)

        const resultToken = submitResult.map(value => value.token)

        const testResult = await submitToken(resultToken)

        let testCasesPassed = 0
        let runtime = 0
        let memory = 0
        let status = 'accepted'
        let errorMessage = null

        for (const test of testResult) {
            if (test.status.id === 3) {
                testCasesPassed++
                runtime += parseFloat(test.time)
                memory = Math.max(test.memory, memory)
            } else {
                if (test.status.id === 4) {
                    status = 'error'
                    errorMessage = test.stderr
                } else {
                    status = 'wrong'
                    errorMessage = test.stderr
                }
            }
        }

        submittedResult.status = status
        submittedResult.status = status;
        submittedResult.testCasesPassed = testCasesPassed;
        submittedResult.errorMessage = errorMessage;
        submittedResult.runtime = runtime;
        submittedResult.memory = memory;

        await submittedResult.save();

        if (!req.result.problemSolved.includes(problemId)) {
            req.result.problemSolved.push(problemId);
            await req.result.save();
        }

        res.status(200).send(submittedResult)


    } catch (err) {
        res.status(500).send(err.message);
    }
}

const runCode = async (req, res) => {
    try {
        const userId = req.result._id
        const problemId = req.params.id

        const { language, code } = req.body

        if (!userId || !code || !problemId || !language)
            return res.status(400).send("Some field missing")

        const problem = await Problem.findById(problemId)

        const languageId = getLangId(language)

        const submission = problem.visibleTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output
        }))

        const submitResult = await submitBatch(submission)

        const resultToken = submitResult.map(value => value.token)

        const testResult = await submitToken(resultToken)

        res.status(201).send(testResult);

    } catch (err) {
        res.status(500).send(err.message)
    }
}

module.exports = { submitCode, runCode }