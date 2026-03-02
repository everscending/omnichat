import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getChannels,
  getPublicChannels,
  createChannel,
  getChannel,
  joinChannel,
  leaveChannel,
  getChannelMembers,
  deleteChannel,
} from "../controllers/channelController.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get user's channels
router.get("/", getChannels);

// Get public channels (for discovery)
router.get("/public", getPublicChannels);

// Create channel
router.post("/", createChannel);

// Get channel by ID
router.get("/:id", getChannel);

// Join channel
router.post("/:id/join", joinChannel);

// Leave channel
router.post("/:id/leave", leaveChannel);

// Get channel members
router.get("/:id/members", getChannelMembers);

// Delete channel
router.delete("/:id", deleteChannel);

export default router;

