const Problem = require('../models/problem')
const Submission = require('../models/submission')
const { getLangId, submitBatch, submitToken } = require('../utils/problemUtility')

const submitCode = async (req, res) => {
    try {
        const userId = req.result._id
        const problemId = req.params.id

        let { code, language } = req.body

        if (!userId || !code || !problemId || !language)
            return res.status(400).send("Some field missing");

        if (language === 'cpp')
            language = 'c++';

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

        if (status === 'accepted' && !req.result.problemSolved.includes(problemId)) {
            req.result.problemSolved.push(problemId);
            await req.result.save();
        }

        const accepted = (status == 'accepted')

        res.status(201).json({
            accepted,
            totalTestCases: submittedResult.testCasesTotal,
            passedTestCases: testCasesPassed,
            runtime,
            memory
        });

    } catch (err) {
        res.status(500).send(err.message);
    }
}

const runCode = async (req, res) => {
    try {
        const userId = req.result._id
        const problemId = req.params.id

        let { language, code } = req.body

        if (!userId || !code || !problemId || !language)
            return res.status(400).send("Some field missing")

        if (language === 'cpp')
            language = 'c++'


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

        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = true;
        let errorMessage = null;

        for (const test of testResult) {
            if (test.status.id == 3) {
                testCasesPassed++;
                runtime = runtime + parseFloat(test.time)
                memory = Math.max(memory, test.memory);
            } else {
                if (test.status.id == 4) {
                    status = false
                    errorMessage = test.stderr
                }
                else {
                    status = false
                    errorMessage = test.stderr
                }
            }
        }

        res.status(201).json({
            success: status,
            testCases: testResult,
            runtime,
            memory
        });

    } catch (err) {
        res.status(500).send(err.message)
    }
}

module.exports = { submitCode, runCode }