import express from "express"

import { decider } from "../middlewares/decider.js";

import {addTodo , completeTodo , deleteTodo , getAllTodos, getTodo, restoreTodo } from "../controllers/todoController.js";

export const todoRouter =express.Router()

todoRouter.use(decider)

todoRouter.patch("/completeTodo/:todoId",completeTodo)

todoRouter.post("/addTodo",addTodo)

todoRouter.get("/getTodo",getTodo)

todoRouter.get("/",getAllTodos)

todoRouter.patch("/deleteTodo/:todoId",deleteTodo)

todoRouter.delete("/deleteTodo/:todoId",deleteTodo)

todoRouter.patch("/restoreTodo/:todoId",restoreTodo)
