# Docker Whale Game - Complete Project Guide

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [File Structure](#file-structure)
5. [Backend Implementation](#backend-implementation)
6. [Frontend Implementation](#frontend-implementation)
7. [Docker Configuration](#docker-configuration)
8. [Setup Instructions](#setup-instructions)
9. [Testing & Debugging](#testing--debugging)
10. [Common Issues & Solutions](#common-issues--solutions)
11. [Backend Engineering Principles](#backend-engineering-principles)

---

## 🎮 Project Overview

**Docker Whale Game** is a Snake-style game where a Docker whale eats containers. As the game progresses:

- The whale's color transitions from blue to red
- Speed increases progressively
- Scores are saved to a MongoDB leaderboard
- Three containerized services work together

**Purpose**: Learn Docker multi-container orchestration while building a fun, portfolio-worthy project.

---

## 🏗️ Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend      │         │    Backend      │         │    MongoDB      │
│   (React)       │────────▶│   (Node.js)     │────────▶│   (Database)    │
│   Port 3000     │   API   │   Port 5000     │  Queries│   Port 27017    │
└─────────────────┘         └─────────────────┘         └─────────────────┘
        │                            │                            │
        └────────────────────────────┴────────────────────────────┘
                          whale-network (Docker Bridge)
```

**Communication Flow**:

1. User plays game in browser → Frontend (React)
2. Game over → Frontend sends score to Backend (REST API)
3. Backend saves score → MongoDB
4. Frontend fetches leaderboard → Backend queries MongoDB

---

## 🛠️ Technology Stack

### Frontend

- **React** (with Vite)
- **Axios** (HTTP client)
- **HTML5 Canvas** (game rendering)

### Backend

- **Node.js** + **Express.js**
- **Mongoose** (MongoDB ODM)
- **CORS** middleware

### Database

- **MongoDB 7.0**

### DevOps

- **Docker** + **Docker Compose**
- **Multi-stage builds**
- **Health checks**
- **Custom networks**
- **Named volumes**

---

## 📁 File Structure

```
docker-whale-game/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── scoreController.js      # Business logic
│   │   ├── models/
│   │   │   └── Score.js                # MongoDB schema
│   │   ├── routes/
│   │   │   └── scoreRoutes.js          # API routes
│   │   ├── config/
│   │   │   └── database.js             # DB connection
│   │   └── server.js                   # App entry point
│   ├── package.json
│   ├── .env
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Game.jsx                # Game component
│   │   │   └── Leaderboard.jsx         # Leaderboard component
│   │   ├── services/
│   │   │   └── api.js                  # API client
│   │   ├── utils/
│   │   │   └── gameEngine.js           # Game logic (OOP)
│   │   ├── App.jsx                     # Main component
│   │   ├── App.css                     # Styles
│   │   └── main.jsx                    # Entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env
│   └── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .gitignore
└── README.md
```

---

## 🔧 Backend Implementation

### 1. Backend Package Setup

```bash
mkdir -p backend/src/{controllers,models,routes,config}
cd backend
npm init -y
npm install express mongoose cors dotenv
npm install --save-dev nodemon
```

### 2. Backend Files

#### `backend/package.json`

```json
{
  "name": "whale-game-backend",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

#### `backend/src/models/Score.js`

```javascript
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
```

#### `backend/src/controllers/scoreController.js`

```javascript
const Score = require("../models/Score");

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
```

#### `backend/src/routes/scoreRoutes.js`

```javascript
const express = require("express");
const router = express.Router();
const scoreController = require("../controllers/scoreController");

router.post("/scores", scoreController.submitScore);
router.get("/scores", scoreController.getLeaderboard);

module.exports = router;
```

#### `backend/src/config/database.js`

```javascript
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoURI =
      process.env.MONGO_URI || "mongodb://localhost:27017/whalegame";

    await mongoose.connect(mongoURI);

    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

#### `backend/src/server.js`

```javascript
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");
const scoreRoutes = require("./routes/scoreRoutes");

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
```

#### `backend/.env`

```env
PORT=5000
MONGO_URI=mongodb://mongodb:27017/whalegame
```

#### `backend/Dockerfile`

```dockerfile
# Multi-stage build for production optimization
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src ./src

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY --from=builder /app/package*.json ./

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "src/server.js"]
```

---

## 🎨 Frontend Implementation

### 1. Frontend Setup

```bash
cd ..
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install axios
```

### 2. Frontend Files

#### `frontend/package.json`

```json
{
  "name": "whale-game-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"
  }
}
```

#### `frontend/src/services/api.js`

```javascript
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 5000,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  async submitScore(playerName, score) {
    try {
      const response = await this.client.post("/scores", { playerName, score });
      return response.data;
    } catch (error) {
      console.error("Submit score failed:", error);
      throw error;
    }
  }

  async getLeaderboard() {
    try {
      const response = await this.client.get("/scores");
      return response.data.data;
    } catch (error) {
      console.error("Fetch leaderboard failed:", error);
      throw error;
    }
  }
}

export default new ApiService();
```

#### `frontend/src/utils/gameEngine.js`

```javascript
export class WhaleGame {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.cellSize = 20;
    this.reset();
  }

  reset() {
    this.whale = {
      body: [{ x: 10, y: 10 }],
      direction: { x: 1, y: 0 },
    };
    this.container = this.generateContainer();
    this.score = 0;
    this.speed = 150; // milliseconds between moves
    this.gameOver = false;
  }

  generateContainer() {
    return {
      x: Math.floor(Math.random() * (this.canvasWidth / this.cellSize)),
      y: Math.floor(Math.random() * (this.canvasHeight / this.cellSize)),
    };
  }

  changeDirection(newDirection) {
    // Prevent 180-degree turns
    if (
      newDirection.x === -this.whale.direction.x ||
      newDirection.y === -this.whale.direction.y
    ) {
      return;
    }
    this.whale.direction = newDirection;
  }

  update() {
    if (this.gameOver) return;

    const head = this.whale.body[0];
    const newHead = {
      x: head.x + this.whale.direction.x,
      y: head.y + this.whale.direction.y,
    };

    // Check wall collision
    if (
      newHead.x < 0 ||
      newHead.x >= this.canvasWidth / this.cellSize ||
      newHead.y < 0 ||
      newHead.y >= this.canvasHeight / this.cellSize
    ) {
      this.gameOver = true;
      return;
    }

    // Check self collision
    if (
      this.whale.body.some(
        (segment) => segment.x === newHead.x && segment.y === newHead.y,
      )
    ) {
      this.gameOver = true;
      return;
    }

    this.whale.body.unshift(newHead);

    // Check container collision
    if (newHead.x === this.container.x && newHead.y === this.container.y) {
      this.score++;
      this.container = this.generateContainer();
      // Increase speed every 5 containers
      if (this.score % 5 === 0) {
        this.speed = Math.max(50, this.speed - 10);
      }
    } else {
      this.whale.body.pop();
    }
  }

  getWhaleColor() {
    // Blue to red transition based on score
    const maxScore = 50;
    const ratio = Math.min(this.score / maxScore, 1);
    const blue = Math.floor(255 * (1 - ratio));
    const red = Math.floor(255 * ratio);
    return `rgb(${red}, ${blue}, 200)`;
  }
}
```

#### `frontend/src/components/Game.jsx`

```jsx
import { useEffect, useRef, useState } from "react";
import { WhaleGame } from "../utils/gameEngine";

export default function Game({ onGameOver }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const intervalRef = useRef(null);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 400;
  const CELL_SIZE = 20;

  useEffect(() => {
    gameRef.current = new WhaleGame(CANVAS_WIDTH, CANVAS_HEIGHT);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const handleKeyPress = (e) => {
      const directions = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
      };

      if (directions[e.key]) {
        e.preventDefault();
        gameRef.current.changeDirection(directions[e.key]);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;

    const gameLoop = () => {
      const game = gameRef.current;
      game.update();

      if (game.gameOver) {
        setIsPlaying(false);
        clearInterval(intervalRef.current);
        onGameOver(game.score);
        return;
      }

      setScore(game.score);
      draw();
    };

    intervalRef.current = setInterval(gameLoop, gameRef.current.speed);

    return () => clearInterval(intervalRef.current);
  }, [isPlaying, onGameOver]);

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const game = gameRef.current;

    // Clear canvas
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw grid
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= CANVAS_WIDTH; i += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i <= CANVAS_HEIGHT; i += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }

    // Draw whale
    ctx.fillStyle = game.getWhaleColor();
    game.whale.body.forEach((segment, index) => {
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2,
      );

      // Draw eyes on head
      if (index === 0) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
          segment.x * CELL_SIZE + 5,
          segment.y * CELL_SIZE + 5,
          3,
          3,
        );
        ctx.fillRect(
          segment.x * CELL_SIZE + 12,
          segment.y * CELL_SIZE + 5,
          3,
          3,
        );
      }
    });

    // Draw container
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(
      game.container.x * CELL_SIZE + 2,
      game.container.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4,
    );
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      game.container.x * CELL_SIZE + 2,
      game.container.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4,
    );
  };

  const startGame = () => {
    gameRef.current.reset();
    setScore(0);
    setIsPlaying(true);
    draw();
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1 style={{ color: "#2563eb", marginBottom: "20px" }}>
        🐋 Docker Whale Game
      </h1>
      <div
        style={{ marginBottom: "10px", fontSize: "24px", fontWeight: "bold" }}
      >
        Score: {score}
      </div>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          border: "3px solid #2563eb",
          borderRadius: "8px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      />
      <div style={{ marginTop: "20px" }}>
        {!isPlaying && (
          <button
            onClick={startGame}
            style={{
              padding: "12px 24px",
              fontSize: "18px",
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {score > 0 ? "Play Again" : "Start Game"}
          </button>
        )}
      </div>
      <div style={{ marginTop: "15px", color: "#64748b" }}>
        Use arrow keys to control the whale
      </div>
    </div>
  );
}
```

#### `frontend/src/components/Leaderboard.jsx`

```jsx
import { useEffect, useState } from "react";
import apiService from "../services/api";

export default function Leaderboard() {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      const data = await apiService.getLeaderboard();
      setScores(data);
    } catch (error) {
      console.error("Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
      <h2 style={{ color: "#2563eb", textAlign: "center" }}>🏆 Leaderboard</h2>
      {loading ? (
        <p style={{ textAlign: "center" }}>Loading...</p>
      ) : scores.length === 0 ? (
        <p style={{ textAlign: "center", color: "#64748b" }}>
          No scores yet. Be the first!
        </p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#2563eb", color: "white" }}>
              <th style={{ padding: "10px", textAlign: "left" }}>Rank</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Player</th>
              <th style={{ padding: "10px", textAlign: "right" }}>Score</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score, index) => (
              <tr key={score._id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "10px" }}>{index + 1}</td>
                <td style={{ padding: "10px" }}>{score.playerName}</td>
                <td
                  style={{
                    padding: "10px",
                    textAlign: "right",
                    fontWeight: "bold",
                  }}
                >
                  {score.score}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
```

#### `frontend/src/App.jsx`

```jsx
import { useState } from "react";
import Game from "./components/Game";
import Leaderboard from "./components/Leaderboard";
import apiService from "./services/api";
import "./App.css";

function App() {
  const [showNameInput, setShowNameInput] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [finalScore, setFinalScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleGameOver = (score) => {
    setFinalScore(score);
    setShowNameInput(true);
    setSubmitted(false);
  };

  const handleSubmitScore = async (e) => {
    e.preventDefault();
    if (!playerName.trim()) return;

    try {
      await apiService.submitScore(playerName, finalScore);
      setSubmitted(true);
      setShowNameInput(false);
      setPlayerName("");
    } catch (error) {
      alert("Failed to submit score. Please try again.");
    }
  };

  return (
    <div className="app">
      <Game onGameOver={handleGameOver} />

      {showNameInput && (
        <div className="modal">
          <div className="modal-content">
            <h2>Game Over!</h2>
            <p>Your Score: {finalScore}</p>
            <form onSubmit={handleSubmitScore}>
              <input
                type="text"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
                required
                autoFocus
              />
              <button type="submit">Submit Score</button>
            </form>
          </div>
        </div>
      )}

      <Leaderboard />
    </div>
  );
}

export default App;
```

#### `frontend/src/App.css`

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu",
    "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.app {
  padding: 40px 20px;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 40px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
}

.modal-content h2 {
  color: #2563eb;
  margin-bottom: 20px;
}

.modal-content input {
  width: 100%;
  padding: 12px;
  margin: 20px 0;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 16px;
}

.modal-content button {
  padding: 12px 24px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
}

.modal-content button:hover {
  background: #1d4ed8;
}
```

#### `frontend/src/main.jsx`

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

#### `frontend/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Docker Whale Game</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### `frontend/vite.config.js`

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
  },
});
```

#### `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

#### `frontend/Dockerfile`

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage with Nginx
FROM nginx:alpine

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom nginx config
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

## 🐳 Docker Configuration

### `docker-compose.yml`

```yaml
version: "3.8"

services:
  # MongoDB Database
  mongodb:
    image: mongo:7.0
    container_name: whale-game-db
    restart: unless-stopped
    environment:
      MONGO_INITDB_DATABASE: whalegame
    volumes:
      - mongodb_data:/data/db
    networks:
      - whale-network
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Backend API
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: whale-game-backend
    restart: unless-stopped
    environment:
      PORT: 5000
      MONGO_URI: mongodb://mongodb:27017/whalegame
      NODE_ENV: production
    ports:
      - "5000:5000"
    depends_on:
      mongodb:
        condition: service_healthy
    networks:
      - whale-network

  # Frontend React App
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        VITE_API_URL: http://localhost:5000/api
    container_name: whale-game-frontend
    restart: unless-stopped
    ports:
      - "3000:80"
    depends_on:
      - backend
    networks:
      - whale-network

# Named volume for MongoDB persistence
volumes:
  mongodb_data:
    driver: local

# Custom bridge network
networks:
  whale-network:
    driver: bridge
```

### `.dockerignore`

```
# Backend
backend/node_modules
backend/npm-debug.log
backend/.env

# Frontend
frontend/node_modules
frontend/npm-debug.log
frontend/dist
frontend/.env

# Git
.git
.gitignore

# Documentation
README.md
*.md
```

### `.gitignore`

```
# Dependencies
node_modules/
npm-debug.log*

# Environment variables
.env
.env.local

# Build outputs
dist/
build/

# Docker
.dockerignore

# IDE
.vscode/
.idea/
```

---

## 🚀 Setup Instructions

### Prerequisites

- **Docker Desktop** installed on Windows
- **Git** (optional, for version control)
- **Text editor** (VS Code recommended)

### Step 1: Create Project Structure

```bash
# Create main directory
mkdir docker-whale-game
cd docker-whale-game

# Create backend structure
mkdir -p backend/src/{controllers,models,routes,config}

# Create frontend structure (will be created by Vite)
```

### Step 2: Setup Backend

```bash
cd backend
npm init -y
npm install express mongoose cors dotenv
npm install --save-dev nodemon
```

Copy all backend files from the sections above into their respective locations.

### Step 3: Setup Frontend

```bash
cd ..
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install axios
```

Copy all frontend files from the sections above. Make sure to:

- Delete the default `src/App.jsx` and `src/App.css`
- Replace with the versions in this guide

### Step 4: Build and Run with Docker

```bash
# From project root
docker-compose up --build
```

**Wait for all services to start**:

- MongoDB: Ready when you see "Waiting for connections"
- Backend: Ready when you see "✅ MongoDB connected successfully"
- Frontend: Ready when Nginx starts

### Step 5: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/health
- **Test leaderboard**: http://localhost:5000/api/scores

---

## 🧪 Testing & Debugging

### 1. Test Backend Locally (Without Docker)

```bash
cd backend

# Create local .env file
echo "PORT=5000
MONGO_URI=mongodb://localhost:27017/whalegame" > .env

# Start MongoDB locally (if installed)
# OR use Docker for just MongoDB:
docker run -d -p 27017:27017 --name mongo-test mongo:7.0

# Run backend
npm run dev
```

**Test endpoints**:

```bash
# Health check
curl http://localhost:5000/health

# Get leaderboard
curl http://localhost:5000/api/scores

# Submit score
curl -X POST http://localhost:5000/api/scores \
  -H "Content-Type: application/json" \
  -d '{"playerName":"TestPlayer","score":100}'
```

### 2. Test Frontend Locally (Without Docker)

```bash
cd frontend

# Create local .env file
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Run frontend
npm run dev
```

Open: http://localhost:5173 (Vite dev server)

### 3. Docker Commands for Debugging

```bash
# View all running containers
docker ps

# View logs for all services
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb

# Execute command inside container
docker exec -it whale-game-backend sh
docker exec -it whale-game-db mongosh

# Stop all services
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v

# Rebuild specific service
docker-compose up --build backend

# View network details
docker network inspect docker-whale-game_whale-network
```

### 4. MongoDB Debugging

```bash
# Connect to MongoDB shell
docker exec -it whale-game-db mongosh

# Inside mongosh:
use whalegame
db.scores.find()
db.scores.countDocuments()
db.scores.find().sort({score: -1}).limit(10)
```

### 5. Check Container Health

```bash
# Check health status
docker inspect whale-game-db | grep -A 10 Health

# Manual health check for backend
docker exec whale-game-backend wget -qO- http://localhost:5000/health
```

---

## ❌ Common Issues & Solutions

### Issue 1: Frontend Can't Connect to Backend

**Symptoms**:

- Leaderboard shows "Loading..." forever
- Console shows CORS errors or network errors

**Solutions**:

```bash
# Check if backend is running
docker logs whale-game-backend

# Verify backend health
curl http://localhost:5000/health

# Check .env file in frontend
cat frontend/.env
# Should show: VITE_API_URL=http://localhost:5000/api

# Rebuild frontend
docker-compose up --build frontend
```

### Issue 2: MongoDB Connection Failed

**Symptoms**:

- Backend logs show "MongoDB connection failed"
- Cannot save scores

**Solutions**:

```bash
# Check MongoDB is running
docker ps | grep mongo

# Check MongoDB logs
docker logs whale-game-db

# Verify MongoDB health
docker exec whale-game-db mongosh --eval "db.adminCommand('ping')"

# Restart MongoDB
docker-compose restart mongodb

# If persistent, remove volume and restart
docker-compose down -v
docker-compose up --build
```

### Issue 3: Port Already in Use

**Symptoms**:

- Error: "Bind for 0.0.0.0:3000 failed: port is already allocated"

**Solutions**:

```bash
# Windows: Find process using port
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# OR change port in docker-compose.yml
# Change "3000:80" to "3001:80"
```

### Issue 4: Container Build Fails

**Symptoms**:

- "npm ERR!" during build
- Build context errors

**Solutions**:

```bash
# Clear Docker build cache
docker-compose build --no-cache

# Check .dockerignore exists
# Verify node_modules is listed

# Remove existing images
docker-compose down --rmi all

# Rebuild from scratch
docker-compose up --build
```

### Issue 5: Game Doesn't Start

**Symptoms**:

- Button doesn't work
- No canvas rendering

**Solutions**:

```bash
# Check browser console for errors (F12)

# Verify all files are in correct locations
ls frontend/src/components/
ls frontend/src/utils/

# Rebuild frontend
cd frontend
npm run build

# Test locally first
npm run dev
```

### Issue 6: Slow Game Performance

**Symptoms**:

- Laggy whale movement
- Delayed controls

**Solutions**:

```javascript
// Adjust speed in gameEngine.js
this.speed = 150; // Increase for slower, decrease for faster

// Or disable interval speed increase
// Comment out these lines in gameEngine.js:
// if (this.score % 5 === 0) {
//   this.speed = Math.max(50, this.speed - 10);
// }
```

### Issue 7: Docker Compose Version Error

**Symptoms**:

- "version is obsolete" warning

**Solutions**:

```yaml
# Remove version line from docker-compose.yml
# Change from:
version: '3.8'

# To: (just remove it, compose V2 doesn't need it)
services:
  mongodb:
  ...
```

---

## 📚 Backend Engineering Principles

### 1. **Separation of Concerns**

```
Controllers → Business Logic
Models      → Data Schema
Routes      → HTTP Routing
Config      → External Dependencies
```

Each layer has a single, clear responsibility.

### 2. **Single Responsibility Principle (SRP)**

**Example from `scoreController.js`**:

```javascript
class ScoreController {
  async submitScore(req, res) {
    /* Only handles score submission */
  }
  async getLeaderboard(req, res) {
    /* Only handles leaderboard retrieval */
  }
}
```

Each method does ONE thing well.

### 3. **Dependency Injection**

```javascript
// database.js exports connection function
module.exports = connectDB;

// server.js imports and uses it
const connectDB = require("./config/database");
connectDB().then(() => {
  /* start server */
});
```

Dependencies are injected, not hardcoded.

### 4. **Service Orchestration (Docker Compose)**

```yaml
depends_on:
  mongodb:
    condition: service_healthy # Backend waits for DB health
```

Services start in correct order, with health checks.

### 5. **Environment-Based Configuration**

```javascript
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/whalegame";
```

Never hardcode environment-specific values.

### 6. **Data Persistence Separation**

```yaml
volumes:
  mongodb_data: # Data lives outside containers
```

Stateless containers + stateful volumes = clean architecture.

### 7. **API Versioning & RESTful Design**

```javascript
app.use('/api', scoreRoutes);  // All routes under /api prefix

router.post('/scores', ...);   // POST for creation
router.get('/scores', ...);    // GET for retrieval
```

Clear, consistent API structure.

### 8. **Error Handling & Logging**

```javascript
try {
  // Operation
} catch (error) {
  console.error("Operation failed:", error);
  res.status(500).json({ error: "Message" });
}
```

Never expose internal errors to clients.

### 9. **Code Reusability (OOP)**

```javascript
export class WhaleGame {
  constructor(width, height) {
    /* Initialize */
  }
  reset() {
    /* Reset state */
  }
  update() {
    /* Game logic */
  }
}
```

Game logic is encapsulated in a reusable class.

### 10. **Health Checks & Monitoring**

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "require('http').get('http://localhost:5000/health', ...)"
```

Production-ready containers self-report health.

---

## 🎯 Docker Concepts Demonstrated

### 1. **Multi-Container Orchestration**

- Three services working together
- Defined in single `docker-compose.yml`

### 2. **Custom Networks**

```yaml
networks:
  whale-network:
    driver: bridge
```

Containers communicate on isolated network.

### 3. **Named Volumes**

```yaml
volumes:
  mongodb_data:
    driver: local
```

Data persists across container restarts.

### 4. **Environment Variables**

```yaml
environment:
  MONGO_URI: mongodb://mongodb:27017/whalegame
```

Configuration without hardcoding.

### 5. **Health Checks**

```yaml
healthcheck:
  test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
```

Ensures services are truly ready.

### 6. **Multi-Stage Builds**

```dockerfile
FROM node:18-alpine AS builder
...
FROM node:18-alpine
COPY --from=builder ...
```

Smaller production images.

### 7. **Service Dependencies**

```yaml
depends_on:
  mongodb:
    condition: service_healthy
```

Controlled startup order.

### 8. **Port Mapping**

```yaml
ports:
  - "3000:80" # Host:Container
```

Access containerized apps from host.

---

## 📖 Additional Resources

### Docker Documentation

- [Docker Compose Overview](https://docs.docker.com/compose/)
- [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Networking in Compose](https://docs.docker.com/compose/networking/)

### Backend Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [REST API Design Best Practices](https://restfulapi.net/)

### Frontend Resources

- [React Documentation](https://react.dev/)
- [Vite Guide](https://vitejs.dev/guide/)
- [HTML5 Canvas Tutorial](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial)

---

## 🎓 Learning Outcomes

By completing this project, you will:

✅ Understand multi-container Docker applications  
✅ Know how to use Docker Compose for orchestration  
✅ Implement custom Docker networks  
✅ Manage data persistence with volumes  
✅ Write production-ready Dockerfiles  
✅ Build RESTful APIs with clean architecture  
✅ Implement OOP principles in JavaScript  
✅ Create interactive HTML5 Canvas games  
✅ Connect frontend and backend services

---

## 📝 Next Steps

1. **Implement the code** following this guide
2. **Test locally** without Docker first
3. **Dockerize** and test with Docker Compose
4. **Add to GitHub** with comprehensive README
5. **Enhance** with features like:
   - Player authentication
   - Real-time multiplayer
   - Power-ups and special containers
   - Sound effects
   - Difficulty levels

---

## 🤝 Contributing

If you enhance this project:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

## 📄 License

This project is created for educational purposes.

---

## 👨‍💻 Author

**Ahmed** - ITI Student, Backend Engineering Track  
_Docker Course Project - 2026_

---

## 🔍 Quick Reference

### Essential Commands

```bash
# Build and start
docker-compose up --build

# Stop
docker-compose down

# View logs
docker-compose logs -f

# Reset database
docker-compose down -v

# Rebuild single service
docker-compose up --build backend
```

### Directory Structure Quick View

```
docker-whale-game/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── config/
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

---

**Good luck with your Docker project! 🐋🚀**
