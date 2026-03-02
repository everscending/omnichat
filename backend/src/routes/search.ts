import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { searchMessages, searchChannels } from "../controllers/searchController.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Search messages
router.get("/messages", searchMessages);

// Search channels
router.get("/channels", searchChannels);

export default router;

