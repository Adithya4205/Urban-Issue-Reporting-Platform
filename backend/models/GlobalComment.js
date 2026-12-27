const mongoose = require('mongoose');

const GlobalCommentSchema = new mongoose.Schema({
  author: { type: String, default: 'Anonymous' },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('GlobalComment', GlobalCommentSchema);
