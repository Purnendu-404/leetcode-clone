const validator = require('validator')

function validate(data){
    const mandatory = ["firstName", "emailId", "password"]
    const isValid = mandatory.every(k=>Object.keys(data).includes(k))
    if(!isValid)
        throw new Error("Some fields are missing")

    if(!validator.isEmail(data.emailId))
        throw new Error("Invalid Email")

    if(!validator.isStrongPassword(data.password))
        throw new Error("Weak Password");
}

module.exports = validate