
const express = require("express");
const router = express.Router();

const {
  chatWithAssistant,
} = require("../Controllers.js/aiAssistantController");

// POST /api/ai-assistant/chat
router.post("/chat", chatWithAssistant);

module.exports = router;
