const express = require("express");
const cookieParser = require("cookie-parser")
const connect = require("./config/db")
const authRouter = require('./routes/userAuth')
const redisClient = require('./config/redis');
const problemRouter = require("./routes/problemCreator");
const submitRouter = require("./routes/submit");

const app = express()
require("dotenv").config()

app.use(express.json())
app.use(cookieParser())

app.use('/users',authRouter) // Not app.post()
app.use('/problems',problemRouter)
app.use('/submissions', submitRouter)

async function init() {
    try {
        await Promise.all([
            connect(),
            redisClient.connect()
        ])

        console.log("DB connected");

        app.listen(process.env.PORT, () => {
            console.log(`Listening on port ${process.env.PORT}`);
        });

    } catch (err) {
        console.error("Error:", err);
    }
}

init();