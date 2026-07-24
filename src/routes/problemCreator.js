const express = require('express')
const problemRouter = express.Router()
const adminMiddleware = require('../middleware/adminMiddleware')

app.post("/create",adminMiddleware, createProblem)
// More ops pending...

module.exports = problemRouter