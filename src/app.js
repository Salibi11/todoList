import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { connection } from "./config/db.js"; 

import { todoRouter } from "./routes/todoRouter.js";
import { router } from "./routes/userRouter.js";

const app = express();

//ACTIVE GENERAL COMPILERS
app.use(express.json());
app.use(cookieParser());
//ACTIVE ROUTES
app.use("/api/users", router);
app.use("/api/todos", todoRouter);

const start = async () => {
    try {
        await connection();
        const PORT = process.env.PORT || 3000;
        app.listen(PORT,'0.0.0.0', () => console.log(`Server is running on port ${PORT}`));
    } catch (error) {
        console.error(`Error in starting SERVER:`, error.message); 
        process.exit(1);
    }
};

start();
