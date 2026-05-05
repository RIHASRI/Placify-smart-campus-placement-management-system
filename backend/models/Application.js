const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true },
  
  status: {
    type: String,
    enum: ['applied', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn'],
    default: 'applied',
  },
  
  // Stage tracking
  currentStage: { type: String, default: 'Applied' },
  stageHistory: [{
    stage: String,
    status: String,
    updatedAt: { type: Date, default: Date.now },
    note: String,
  }],
  
  // Interview scheduling
  interviewDate: { type: Date },
  interviewLink: { type: String },
  interviewNote: { type: String },
  
  // Notes
  recruiterNote: { type: String },
  
  // Resume at time of application
  resumeSnapshot: { type: String },
  
  isWithdrawn: { type: Boolean, default: false },
}, { timestamps: true });

// Unique: one application per student per job
applicationSchema.index({ student: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
