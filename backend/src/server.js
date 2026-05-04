require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");
const scoreRoutes = require("./routes/score.route");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

// Routes
app.use("/api", scoreRoutes);

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});
