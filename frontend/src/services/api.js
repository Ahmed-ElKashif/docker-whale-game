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
