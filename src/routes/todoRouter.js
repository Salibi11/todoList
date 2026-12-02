import express from "express"

import { decider } from "../middlewares/decider.js";

import {addTodo, completeTodo, deleteTodo , deleteTodoPermanently, getTodo } from "../controllers/todoController.js";

export const todoRouter =express.Router()

todoRouter.use(decider)

todoRouter.patch("/api/todos/completeTodo",completeTodo)

todoRouter.post("/api/todos/addTodo",addTodo)

todoRouter.get("/api/todos/getTodo",getTodo)

todoRouter.patch("/api/todos/deleteTodo",deleteTodo)

todoRouter.delete("/api/todos/deleteTodoPermanently",deleteTodoPermanently)
