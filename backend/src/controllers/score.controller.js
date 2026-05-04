const Score = require("../models/score.model");

class ScoreController {
  // POST /api/scores - Submit new score
  async submitScore(req, res) {
    try {
      const { playerName, score } = req.body;

      // Validation
      if (!playerName || score === undefined) {
        return res.status(400).json({
          error: "Player name and score are required",
        });
      }

      const newScore = new Score({ playerName, score });
      await newScore.save();

      res.status(201).json({
        message: "Score submitted successfully",
        data: newScore,
      });
    } catch (error) {
      console.error("Submit score error:", error);
      res.status(500).json({ error: "Failed to submit score" });
    }
  }

  // GET /api/scores - Get top 10 leaderboard
  async getLeaderboard(req, res) {
    try {
      const topScores = await Score.find()
        .sort({ score: -1 })
        .limit(10)
        .select("playerName score createdAt");

      res.status(200).json({
        data: topScores,
      });
    } catch (error) {
      console.error("Get leaderboard error:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  }
}

module.exports = new ScoreController();
