const mongoose = require('mongoose');

const preparationGuideSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  
  overview: { type: String },
  industry: { type: String },
  logo: { type: String },
  
  // Recruitment Process
  process: [{
    round: Number,
    name: String,
    description: String,
    duration: String,
  }],
  
  // Topics to Prepare
  topics: [{
    category: String, // e.g. "DSA", "System Design", "HR"
    items: [String],
  }],
  
  // Interview Questions
  interviewQuestions: [{
    category: String,
    question: String,
    answer: String,
  }],
  
  // Resources
  resources: [{
    title: String,
    url: String,
    type: String, // 'video', 'article', 'book', 'practice'
  }],
  
  // Tips
  tips: [{ type: String }],
  
  // CTC range
  ctcRange: { type: String },
  
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('PreparationGuide', preparationGuideSchema);
