import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getConversations,
  getMessages,
  sendMessage,
} from "../controllers/dmController.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all DM conversations
router.get("/conversations", getConversations);

// Get messages for a conversation with a specific user
router.get("/conversations/:userId/messages", getMessages);

// Send a direct message
router.post("/send", sendMessage);

export default router;

