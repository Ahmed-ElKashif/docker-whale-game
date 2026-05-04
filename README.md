# 🐋 Docker Whale Game

> **A containerized full-stack React & Node.js microservice architecture disguised as an awesome retro arcade game.**

Play as the iconic Docker Whale! Eat shipping containers, evolve through multiple aquatic stages, and compete on a global database-driven leaderboard.

### 🛠️ The Tech Stack

- **Frontend:** React | Vite | HTML5 Canvas API
- **Backend:** Node.js | Express | Mongoose
- **Database:** MongoDB 7.0
- **DevOps:** Docker | Docker Compose | Multi-Stage Builds

---

## 🚀 Quick Start

You can run this entire full-stack application with a single command.

**Option 1: Play the Game (Production Mode)**
Pulls the pre-built, optimized microservices directly from Docker Hub.

```bash
docker-compose -f docker-compose.prod.yml up -d
```

**Option 2: Build from Source (Development Mode)**
Compiles the frontend and backend locally for active development.

```bash
docker-compose up --build
```

🎯 **Access the game at:** `http://localhost:3000`

---

## 🏗️ Docker Concepts Demonstrated

This project serves as a practical implementation of core DevOps and containerization principles:

- 🐳 **Multi-Container Orchestration:** Three distinct services (UI, API, DB) running in harmony via `docker-compose.yml`.
- 🌉 **Custom Networks:** Services communicate securely over an isolated `whale-network` bridge.
- 💾 **Data Persistence:** Utilizes Docker Named Volumes so MongoDB high scores survive container restarts.
- 🏥 **Service Dependencies:** Implements `healthcheck` and `depends_on` to ensure the Node backend waits patiently for the database to boot.
- 📦 **Multi-Stage Builds:** Uses `node:20-alpine` to compile the React app, then serves the static assets via a lightweight Nginx container to minimize image size.

---

## 🎮 Game Features

- **Object-Oriented Engine:** Game logic is cleanly separated from React UI components.
- **Dynamic Evolution System:** Player morphs (Guppy → Dolphin → Shark → Docker Whale) based on real-time score thresholds.
- **Canvas API Graphics:** No external image assets; everything is drawn mathematically on the HTML5 Canvas.
- **RESTful Leaderboard:** Scores are posted and fetched asynchronously from the containerized MongoDB instance.

---

## 🔮 Future Roadmap

The core architecture is complete, but planned enhancements include:

- 🔒 **Player Authentication:** JWT-based login to track long-term progression.
- ⚡ **Real-Time Multiplayer:** Integrating Socket.io for live competitive leaderboards.
- 🔊 **Sound Design:** Audio cues for eating containers and evolutionary milestones.

---

## 👨‍💻 Author

**Ahmed El-Kashif**
Information Technology Institute (ITI) - Frontend Cross Platform Mobile Development
Docker Course Project - 2026
