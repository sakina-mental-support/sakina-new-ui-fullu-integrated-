const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Session = require("../models/Session");

// GET /api/sessions - Fetch user session history
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const sessions = await Session.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/sessions - Save a new session
router.post("/", authMiddleware, async (req, res, next) => {
  try {
    const { type, duration, moodBefore, moodAfter, notes, metadata } = req.body;
    
    const newSession = new Session({
      userId: req.user.id,
      type,
      duration,
      moodBefore,
      moodAfter,
      notes,
      metadata
    });
    
    await newSession.save();
    
    res.status(201).json({
      success: true,
      data: newSession
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/sessions/sync - Bulk upload from LocalStorage (Migration)
router.post("/sync", authMiddleware, async (req, res, next) => {
  try {
    const { history } = req.body;
    
    if (!Array.isArray(history)) {
      return res.status(400).json({ error: "Invalid history data" });
    }
    
    const sessionsToSave = history.map(item => ({
      userId: req.user.id,
      type: item.type || 'Session',
      duration: item.duration || 0,
      moodBefore: item.moodBefore || 'Unknown',
      moodAfter: item.moodAfter || item.mood || 'Unknown',
      notes: item.notes || '',
      createdAt: item.completedAt || item.date || new Date()
    }));
    
    // Use insertMany for bulk operation
    await Session.insertMany(sessionsToSave, { ordered: false });
    
    res.json({
      success: true,
      message: `${sessionsToSave.length} sessions synced successfully`
    });
  } catch (error) {
    // Handle duplicate key errors if necessary (though createdAt will be different)
    next(error);
  }
});

module.exports = router;
