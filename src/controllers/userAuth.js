const User = require('../models/user')
const validate = require('../utils/validator')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    try {
        validate(req.body)
        const { emailId, password } = req.body

        req.body.password = await bcrypt.hash(password, 10)
        const user = await User.create(req.body)

        const token = jwt.sign({ _id: user._id, emailId: emailId }, process.env.JWT_KEY, { expiresIn: 60 * 60 })
        res.cookie("token", token, { maxAge: 60 * 60 * 1000, httpOnly: true })

        res.status(201).send("User Registered Successfully")
    } catch (err) {
        res.status(400).send(err.message);
    }
}

const login = async (req, res) => {
    try{
        const { emailId, password } = req.body

        if(!emailId || !password)
            throw new Error("Invalid Credentials")

        const user = await User.findOne({emailId}) 

        if (!user) {
            throw new Error("Invalid Credentials")
        }
        const match = await bcrypt.compare(password,user.password)

        if(!match)
            throw new Error("Invalid Credentials")

        const token =  jwt.sign({_id:user._id , emailId:emailId},process.env.JWT_KEY,{expiresIn: 60*60});
            res.cookie('token',token,{maxAge: 60*60*1000})
            res.status(200).send("Logged In Succeessfully")
    } catch(err){
        res.status(401).send(err.message)
    }   
}

// const logout = (res.req)=>{
//     try{

//     }catch(err){
//         res.status().send(err.message)
//     }
// }

module.exports = {register, login}