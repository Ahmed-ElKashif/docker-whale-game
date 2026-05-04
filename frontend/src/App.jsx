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
