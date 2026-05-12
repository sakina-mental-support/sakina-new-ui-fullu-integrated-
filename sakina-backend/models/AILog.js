const mongoose = require("mongoose");

const aiLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    response: {
      type: String,
      required: true,
    },
    provider: {
      type: String, // 'gemini', 'nvidia', 'fallback'
    },
    emotion: {
      type: String,
    },
    processingTimeMs: {
      type: Number,
    },
    tokens: {
      type: Number,
    },
    context: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
aiLogSchema.index({ userId: 1, createdAt: -1 });
aiLogSchema.index({ provider: 1 });

module.exports = mongoose.model("AILog", aiLogSchema);
