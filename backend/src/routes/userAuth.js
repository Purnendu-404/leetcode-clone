const express = require('express')
const authRouter =  express.Router()
const {login, register, logout, adminRegister, deleteUser, getProfile, checkAuth} = require('../controllers/userAuth')
const userMiddleware = require('../middleware/userMiddleware')
const adminMiddleware =  require('../middleware/adminMiddleware')

//Register
authRouter.post("/register",register)

//LogIn
authRouter.post("/login",login)

// LogOut
authRouter.post("/logout",userMiddleware, logout)

// Admin Regsiter
authRouter.post("/admin/register", adminMiddleware, adminRegister) // protected route
// Admin chooses what should be the role...

// GetProfile
authRouter.get("/profile", userMiddleware, getProfile)

// Delete Profile
authRouter.delete("/delete", userMiddleware, deleteUser)

// Check Auth
authRouter.get("/check", userMiddleware, checkAuth)

module.exports = authRouter