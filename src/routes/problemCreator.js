const express = require('express')
const problemRouter = express.Router()
const adminMiddleware = require('../middleware/adminMiddleware')
const createProblem = require('../controllers/userProblem')

problemRouter.post("/create",adminMiddleware, createProblem)
// More ops pending...

module.exports = problemRouter