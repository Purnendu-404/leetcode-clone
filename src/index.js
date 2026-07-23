const express = require("express");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const connect = require("./config/db");
const app = express();

app.use(express.json());
app.use(cookieParser());

async function init() {
    try {
        await connect();
        console.log("DB connected");

        app.listen(process.env.PORT, () => {
            console.log(`Listening on port ${process.env.PORT}`);
        });
    } catch (err) {
        console.error("Error:", err);
    }
}

init();