const User = require('../models/user')
const validate = require('../utils/validator')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');
const Submission = require('../models/submission');

const register = async (req, res) => {
    try {
        validate(req.body)
        const { emailId, password } = req.body

        req.body.password = await bcrypt.hash(password, 10)

        req.body.role = 'user' // by default => "user"
        const user = await User.create(req.body)

        const token = jwt.sign({ _id: user._id, emailId: emailId, role: user.role }, process.env.JWT_KEY, { expiresIn: 60 * 60 })
        res.cookie("token", token, { maxAge: 60 * 60 * 1000, httpOnly: true })

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role,
        }

        res.status(201).json({
            user: reply,
            message: "Registered Successfully"
        })
    } catch (err) {
        res.status(400).json({
            message: err.message,
        });
    }
}

const login = async (req, res) => {
    try {
        const { emailId, password } = req.body

        if (!emailId || !password)
            throw new Error("Invalid Credentials")

        const user = await User.findOne({ emailId })

        if (!user) {
            throw new Error("Invalid Credentials")
        }

        const match = await bcrypt.compare(password, user.password)

        if (!match)
            throw new Error("Invalid Credentials")

        const token = jwt.sign({ _id: user._id, emailId: emailId, role: user.role }, process.env.JWT_KEY, { expiresIn: 60 * 60 })
        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role,
        }
        res.cookie('token', token, { maxAge: 60 * 60 * 1000 })

        res.status(200).json({
            user: reply,
            message: "Logged in Successfully"
        })
    } catch (err) {
        res.status(400).json({
            message: err.message,
        });
    }
}

const logout = async (req, res) => {
    try {
        const { token } = req.cookies

        if (!token) throw new Error("Invalid Token")

        const payload = jwt.decode(token)

        await redisClient.set(`token:${token}`, 'Blocked');
        const ttl = payload.exp - Math.floor(Date.now() / 1000);
        await redisClient.expire(`token:${token}`, ttl);

        res.clearCookie("token")
        res.status(200).send("Logged Out Successfully");

    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
}

const adminRegister = async (req, res) => {
    try {
        validate(req.body)
        const { emailId, password } = req.body

        req.body.password = await bcrypt.hash(password, 10)
        // Admin handles the role
        const user = await User.create(req.body)
        const token = jwt.sign({ _id: user._id, emailId: emailId, role: user.role }, process.env.JWT_KEY, { expiresIn: 60 * 60 })
        res.cookie("token", token, { maxAge: 60 * 60 * 1000, httpOnly: true })

        res.status(201).send("User Registered Successfully")
    } catch (err) {
        console.error(err);
        res.status(400).send(err.message);
    }
}

const deleteUser = async (req, res) => {
    try {
        const userId = req.result._id
        await User.findByIdAndDelete(userId)
        await Submission.deleteMany({ userId })
        res.status(200).send("Deleted Successfully")
    } catch (err) {
        res.status(500).send(err.message)
    }
}

const getProfile = async (req, res) => {
    try {
        const userId = req.result._id

        const user = await User.findById(userId)

        if (!user) {
            throw new Error("No user found")
        }
        res.status(200).json(user)

    } catch (err) {
        res.status(500).send(err.message)
    }
}

const checkAuth = (req, res) => {
    try {
        const reply = {
            firstName: req.result.firstName,
            emailId: req.result.emailId,
            _id: req.result._id,
            role: req.result.role
        }

        res.status(200).json({
            user: reply,
            message: "Valid User"
        });
    } catch (err) {
        res.status(400).json({
            message: err.message,
        });
    }
}

module.exports = { register, login, logout, adminRegister, deleteUser, getProfile, checkAuth }