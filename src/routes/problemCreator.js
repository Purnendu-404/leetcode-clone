const express = require('express')
const problemRouter = express.Router()
const adminMiddleware = require('../middleware/adminMiddleware')
const {createProblem, updateProblem, deleteProblem, getProblemById, getAllProblems} = require('../controllers/userProblem')

problemRouter.post("/create",adminMiddleware, createProblem)
problemRouter.post("/update/:id",adminMiddleware, updateProblem)
problemRouter.post("/delete/:id",adminMiddleware, deleteProblem)

problemRouter.get("/:id", userMiddleware, getProblemById);
problemRouter.get("/", userMiddleware, getAllProblems);
// problemRouter.get("/solved", userMiddleware, getSolvedProblems);

module.exports = problemRouter