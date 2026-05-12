const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      required: true, // e.g., 'Breathing', 'Meditation', 'Chat'
    },
    duration: {
      type: Number, // in seconds or minutes
    },
    moodBefore: {
      type: String,
    },
    moodAfter: {
      type: String,
    },
    intensityBefore: {
      type: Number,
    },
    intensityAfter: {
      type: Number,
    },
    notes: {
      type: String,
    },
    metadata: {
      type: Map,
      of: String,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

// Indexes
sessionSchema.index({ userId: 1, createdAt: -1 });
sessionSchema.index({ type: 1 });

module.exports = mongoose.model("Session", sessionSchema);
