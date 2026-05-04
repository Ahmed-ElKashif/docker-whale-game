const mongoose = require("mongoose");

const scoreSchema = new mongoose.Schema({
  playerName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient leaderboard queries
scoreSchema.index({ score: -1 });

module.exports = mongoose.model("Score", scoreSchema);
