import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { getAllUsers } from "../controllers/userController.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all users
router.get("/", getAllUsers);

export default router;

