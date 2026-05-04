const express = require("express");
const router = express.Router();
const scoreController = require("../controllers/score.controller");

router.post("/scores", scoreController.submitScore);
router.get("/scores", scoreController.getLeaderboard);

module.exports = router;
