const express = require('express')
const problemRouter = express.Router()
const userMiddleware = require('../middleware/userMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
const {createProblem, updateProblem, deleteProblem, getProblemById, getAllProblems, getSolvedProblems} = require('../controllers/userProblem')

problemRouter.post("/create",adminMiddleware, createProblem)
problemRouter.patch("/update/:id",adminMiddleware, updateProblem)
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem)

problemRouter.get("/:id", userMiddleware, getProblemById);
problemRouter.get("/", userMiddleware, getAllProblems);
problemRouter.get("/solved", userMiddleware, getSolvedProblems);

module.exports = problemRouter