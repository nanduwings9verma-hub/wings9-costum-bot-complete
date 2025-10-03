const express = require('express');
const { getGeminiResponse } = require('../services/geminiService');
const { getContext } = require('../services/contextService');

const router = express.Router();

router.post('/', async (req, res) => {
  const { prompt } = req.body;

  try {
    const context = await getContext(prompt);
    const answer = await getGeminiResponse(prompt, context);
    res.json({ answer });
  } catch (err) {
    console.error("❌ Chat Route Error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
