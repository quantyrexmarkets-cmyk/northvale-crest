const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/generate-lyrics", (req, res) => {
  const { mood } = req.body;

  const lyrics = {
    happy: "Sunlight dancing in my veins,\nNo more fear, no more chains,\nI'm rising higher every day,\nMusic takes my doubts away.",
    sad: "Midnight whispers call my name,\nBroken hearts and silent rain,\nStill I sing through all the pain,\nHoping light will come again.",
    chill: "Slow waves crashing in my mind,\nDrifting where the stars align,\nNo rush, no race, just time,\nLiving life in perfect rhyme.",
    hype: "Turn it up, we own the night,\nHeartbeat racing, feel the fire ignite,\nNo limits, we take flight,\nCrown the moment, this our time!"
  };

  res.json({
    text: lyrics[mood] || "Choose a mood and let's create magic 🎵"
  });
});

app.listen(PORT, () => {
  console.log(`🔥 MoodBeat running on http://localhost:${PORT}`);
});
