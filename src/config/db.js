const mongoose = require('mongoose')

async function connectToDB(){
    try{
        await mongoose.connect(process.env.DB_CONNECT_STRING)
        console.log("Mongo connected")
    } catch(err){
        console.error("Mongo error:", err.message)
        throw err;
    }
}

module.exports = connectToDB