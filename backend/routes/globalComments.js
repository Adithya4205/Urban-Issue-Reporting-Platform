const express = require('express');
const router = express.Router();
const GlobalComment = require('../models/GlobalComment');

// Get all global comments sorted by newest
router.get('/', async (req, res) => {
  try {
    const comments = await GlobalComment.find().sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Post a new global comment
router.post('/', async (req, res) => {
  const { author, text } = req.body;
  if (!text) return res.status(400).json({ message: "Comment text required" });

  try {
    const newComment = new GlobalComment({ author: author || 'Anonymous', text });
    await newComment.save();
    res.status(201).json(newComment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
