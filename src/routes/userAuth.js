const express = require('express')
const authRouter =  express.Router()

//Register
authRouter.post("/register",register)

//LogIn
authRouter.post("/login",login)

// LogOut
authRouter.post("/logout",logout)

// GetProfile
authRouter.post("/profile",profile)