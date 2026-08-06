const express = require('express')
const problemRouter = express.Router()
const userMiddleware = require('../middleware/userMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
const {getProblemForAdmin, createProblem, updateProblem, deleteProblem, getProblemById, getAllProblems, getSolvedProblems, submittedProblems} = require('../controllers/userProblem')

problemRouter.post("/create",adminMiddleware, createProblem)
problemRouter.patch("/update/:id",adminMiddleware, updateProblem)
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem)

problemRouter.get("/solved", userMiddleware, getSolvedProblems);
problemRouter.get("/submission/:id", userMiddleware, submittedProblems);
problemRouter.get("/:id", userMiddleware, getProblemById);
problemRouter.get("/", userMiddleware, getAllProblems);

problemRouter.get("/admin/:id",adminMiddleware,getProblemForAdmin);

module.exports = problemRouter