const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true },
  
  // Job Details
  title: { type: String, required: true },
  description: { type: String, required: true },
  jobType: { type: String, enum: ['Full-Time', 'Internship', 'PPO', 'Contract'], default: 'Full-Time' },
  location: { type: String },
  ctc: { type: String }, // e.g. "12 LPA" or "50,000/month"
  stipend: { type: String }, // for internships
  
  // Eligibility Criteria
  eligibility: {
    minCGPA: { type: Number, default: 0 },
    departments: [{ type: String }], // empty = all departments
    years: [{ type: Number }], // e.g. [3, 4]
    skills: [{ type: String }],
    backlogs: { type: Number, default: 0 }, // max allowed active backlogs
    tenthPercentage: { type: Number, default: 0 },
    twelfthPercentage: { type: Number, default: 0 },
  },
  
  // Process
  stages: [{ type: String }], // e.g. ["Online Test", "Technical Interview", "HR Interview"]
  deadline: { type: Date, required: true },
  joiningDate: { type: Date },
  
  // Status
  status: { type: String, enum: ['active', 'closed', 'paused'], default: 'active' },
  isApproved: { type: Boolean, default: false },
  
  // Stats
  totalApplications: { type: Number, default: 0 },
  
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
