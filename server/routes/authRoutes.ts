import express from "express";
import { registerUser, loginUser, getMe } from "../controllers/authController";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected route
router.get("/me", authMiddleware as express.RequestHandler, getMe as express.RequestHandler);

export default router;
