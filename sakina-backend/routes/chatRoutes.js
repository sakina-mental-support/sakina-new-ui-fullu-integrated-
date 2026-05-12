const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const AILog = require("../models/AILog");


// ── Rich fallback responses when Python AI is offline ──
const FALLBACK_DATABASE = {
  sad: [
    "I hear the weight in your words. I'm sitting here with you in this space.",
    "It's okay to feel this way. I'm here to hold this moment with you.",
    "I'm listening. You don't have to carry this alone right now.",
    "I can feel how heavy this is for you. I'm here, and I'm not going anywhere."
  ],
  anxious: [
    "Let's slow things down together. Take a breath — what's the loudest thought right now?",
    "I'm right here with you. We can take this as slowly as you need.",
    "It's understandable to feel unsettled. Let's just focus on being present for a moment.",
    "I hear the worry in your voice. Let's try to ground ourselves together."
  ],
  stressed: [
    "One thing at a time. You're doing your best and that is enough.",
    "Let's simplify everything for a moment. Just one single breath for now.",
    "It's a lot to process. I'm here to help you find some quiet in the noise.",
    "You've been carrying a lot. It's okay to put it down for a moment while we talk."
  ],
  neutral: [
    "I'm here to listen. Tell me more about what's going through your mind.",
    "I'm listening closely. Please, share whatever feels right.",
    "Thank you for sharing that with me. I'm here to support you in whatever way you need.",
    "I hear you. What's the most important thing for us to talk about right now?"
  ]
};

const getFallback = (text = "") => {
  const t = text.toLowerCase();
  let category = "neutral";
  
  if (/sad|cry|depress|hopeless|lonely|hurt|dead|loss|grief|pain/.test(t)) category = "sad";
  else if (/anxious|panic|worry|scared|nervous|fear|breathe/.test(t)) category = "anxious";
  else if (/stress|exhaust|tired|drain|burnout|overwhelmed/.test(t)) category = "stressed";
  else if (/angry|rage|frustrat|hate|mad/.test(t)) category = "angry";


  const options = FALLBACK_DATABASE[category] || FALLBACK_DATABASE.neutral;
  const response = options[Math.floor(Math.random() * options.length)];
  
  // Contextual additions
  if (/what can i do|help|how/.test(t)) {
    return response + " Perhaps we could start by just identifying one small thing that feels manageable right now?";
  }
  
  return response;
};

// POST /api/chat
router.post("/", authMiddleware, async (req, res, next) => {
  try {
    const { text, message, context } = req.body;
    const inputText = text || message || "";
    const userId = req.user.id || req.user._id;

    if (!inputText) {
      return res.status(400).json({ success: false, message: "Text is required" });
    }

    // Save user message (non-blocking — don't fail if DB write fails)
    let convId = null;
    try {
      const newConv = await Conversation.create({ user: userId, title: inputText.substring(0, 30) });
      convId = newConv._id;
      await Message.create({ conversationId: convId, sender: "user", content: inputText });
    } catch (dbErr) {
      console.warn("DB write skipped:", dbErr.message);
    }

    // 1. Get recent history (last 5 messages) to provide context
    let history = [];
    try {
      if (userId) {
        const recentMessages = await Message.find({ sender: { $in: ["user", "ai"] } })
          .sort({ createdAt: -1 })
          .limit(6); // Get last 6 (3 pairs)
        history = recentMessages.reverse().map(m => ({
          role: m.sender === "ai" ? "assistant" : "user",
          content: m.content
        }));
      }
    } catch (err) {
      console.warn("History fetch failed:", err.message);
    }

    // Try calling Python AI service
    const pythonAiUrl = process.env.PYTHON_AI_URL || "http://127.0.0.1:5001/api/chat";
    let aiResponse = null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

      const pyRes = await fetch(pythonAiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: inputText, 
          user_id: userId, 
          context,
          history: history // 👈 Pass history here
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (pyRes.ok) {
        const pyData = await pyRes.json();
        aiResponse = pyData.response || pyData.message || null;

        // Save AI reply
        if (convId && aiResponse) {
          await Message.create({
            conversationId: convId,
            sender: "ai",
            content: aiResponse,
            emotionTag: pyData.emotion?.primary_emotion || null,
          }).catch(() => {});
        }
      }
    } catch (pyErr) {
      console.warn("Python AI offline, using fallback:", pyErr.message);
    }

    // Use fallback if Python didn't respond
    if (!aiResponse) {
      aiResponse = getFallback(inputText);
    }

    // AI Audit Logging
    try {
      const startTime = Date.now();
      // Calculate this after the call or before
      const processingTime = aiResponse ? Date.now() - startTime : 0; 
      
      await AILog.create({
        userId,
        prompt: inputText,
        response: aiResponse,
        provider: aiResponse === getFallback(inputText) ? 'fallback' : (process.env.NVIDIA_API_KEY ? 'nvidia' : 'gemini'),
        emotion: inputText.substring(0, 20), // Placeholder or actual emotion if available
        processingTimeMs: processingTime,
        context: context
      });
    } catch (logErr) {
      console.warn("Audit log failed:", logErr.message);
    }

    res.status(200).json({
      success: true,
      data: { response: aiResponse },
      conversationId: convId,
    });

  } catch (error) {
    console.error("Chat route error:", error);
    // Always return something — never leave frontend hanging
    res.status(200).json({
      success: true,
      data: { response: getFallback(req.body?.text || "") },
    });
  }
});


// POST /api/chat/tts
router.post("/tts", authMiddleware, async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: "Text required" });

    const pythonTtsUrl = (process.env.PYTHON_AI_URL || "http://127.0.0.1:5001/api/chat").replace("/chat", "/tts");

    const response = await fetch(pythonTtsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) throw new Error(`TTS failed: ${response.status}`);
    const ttsData = await response.json();
    res.status(200).json({ success: true, audio_base64: ttsData.audio_base64 });
  } catch (error) {
    res.status(200).json({ success: false, message: "TTS unavailable" });
  }
});

module.exports = router;
