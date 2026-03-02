import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getMessages,
  createMessage,
  updateMessage,
  deleteMessage,
  markAsRead,
} from "../controllers/messageController.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get messages for a channel
router.get("/:channelId", getMessages);

// Create message
router.post("/", createMessage);

// Update message
router.put("/:id", updateMessage);

// Delete message
router.delete("/:id", deleteMessage);

// Mark channel as read
router.post("/:channelId/read", markAsRead);

export default router;

