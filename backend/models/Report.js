// models/Report.js
const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  author: { type: String, default: 'Community' },
  text: String,
  createdAt: { type: Date, default: Date.now }
});

const ReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: { type: String, required: true }, // pothole, streetlight, waste...
  status: { type: String, enum: ['open','in_progress','resolved','rejected'], default: 'open' },
  photos: [String], // paths to uploads
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  comments: [CommentSchema],
  reporterName: String,
  reporterEmail: { type: String }, // optional
  createdAt: { type: Date, default: Date.now }
});

ReportSchema.index({location:'2dsphere'});
ReportSchema.index({title:'text',description:'text'});
module.exports = mongoose.model('Report', ReportSchema);
