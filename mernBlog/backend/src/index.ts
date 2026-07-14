
import dotenv from "dotenv"; // importing dotenv package

dotenv.config(); // so frirstly we have to configure the dotenv

import { app } from "./app.js";
import db_connect from "./db/index.js";


const PORT = process.env.PORT;

db_connect()
.then(() => {
    app.listen(PORT, () => {
        console.log(`Server is listening on port ${PORT}`)
    })
})
.catch((error) => {
    console.log("Connection failed", error)
})