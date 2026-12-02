import express from "express"

import { decider } from "../middlewares/decider.js";

import {addTodo, completeTodo, deleteTodo , deleteTodoPermanently, getTodo } from "../controllers/todoController.js";

export const todoRouter =express.Router()

todoRouter.use(decider)

todoRouter.patch("/completeTodo",completeTodo)

todoRouter.post("/addTodo",addTodo)

todoRouter.get("/getTodo",getTodo)

todoRouter.patch("/deleteTodo",deleteTodo)

todoRouter.delete("/deleteTodoPermanently",deleteTodoPermanently)
