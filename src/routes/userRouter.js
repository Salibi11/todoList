import {
  createUser,
  login,
  logout,
  refresh,
} from "../controllers/userController.js";

import { decider } from "../middlewares/decider.js";

import express from "express";

export const router = express.Router();

router.post("/register", createUser);

router.post("/login", login);

router.post("/logout", decider, logout);

router.post("/refresh", refresh);
