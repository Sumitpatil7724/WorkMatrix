import { Router } from "express";
import { register, login ,getMe} from "./user.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { get } from "node:http";

const router = Router();

// Register route
router.post('/register', register);

// Login route
router.post('/login', login);

//to get current user and verify user is authenticated or not
router.get('/me', authMiddleware,getMe);

export default router;