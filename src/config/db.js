const mongoose = require('mongoose')

async function connectToDB(){
    try{
        await mongoose.connect(process.env.DB_CONNECT_STRING)
    } catch(err){
        console.error('Error : ' + err.message)
    }
}

module.exports = connectToDB