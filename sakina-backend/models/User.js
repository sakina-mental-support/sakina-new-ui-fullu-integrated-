const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    emergencyContact: {
      name: { type: String },
      phone: { type: String },
      relation: { type: String },
    },

    isHighRisk: {
      type: Boolean,
      default: false,
    },

    lastActive: {
      type: Date,
      default: Date.now,
    },

    settings: {
      theme: { type: String, default: 'Oceanic Serenity' },
      notifications: { type: Boolean, default: true },
      preferredPersona: { type: String, default: 'Gentle Friend' }
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    }
  },

  {
    timestamps: true,
  }
);

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ lastActive: -1 });

module.exports = mongoose.model("User", userSchema);