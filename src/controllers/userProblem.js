const { submitBatch, getLangId, submitToken } = require("../utils/problemUtility")
const Problem = require('../models/problem')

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
                console.log(test)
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

module.exports = createProblem