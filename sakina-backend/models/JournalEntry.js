const mongoose = require('mongoose');

const JournalEntrySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    detectedMood: { type: String, default: 'neutral' },
    sentimentScore: { type: Number, default: 0 }, // -1 to 1
    intensity: { type: Number, default: 0.5 },    // 0 to 1
    reflectionQuestion: { type: String },
    wordCount: { type: Number },
    tags: [{ type: String }],
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });


// Indexes for performance
JournalEntrySchema.index({ userId: 1, createdAt: -1 });
JournalEntrySchema.index({ detectedMood: 1 });

module.exports = mongoose.model('JournalEntry', JournalEntrySchema);

