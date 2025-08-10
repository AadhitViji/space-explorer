const express = require('express');
const app = express();
const port = 3000;
const fs = require('fs');

app.use(express.static('public'));
app.use(express.json());

// Leaderboard
let leaderboard = [];
if (fs.existsSync('leaderboard.json')) {
  leaderboard = JSON.parse(fs.readFileSync('leaderboard.json'));
}

function saveLeaderboard() {
  fs.writeFileSync('leaderboard.json', JSON.stringify(leaderboard.slice(0, 10))); // Top 10
}

// Get leaderboard
app.get('/leaderboard', (req, res) => {
  res.json(leaderboard);
});

// Submit score
app.post('/score', (req, res) => {
  const { name, score } = req.body;
  if (name && score >= 0) {
    leaderboard.push({ name, score, date: new Date() });
    leaderboard.sort((a, b) => b.score - a.score); // Sort descending
    saveLeaderboard();
    res.json({ success: true, leaderboard });
  } else {
    res.status(400).json({ success: false, message: 'Invalid data' });
  }
});

app.listen(port, () => {
  console.log(`Game running at http://localhost:${port}`);
});