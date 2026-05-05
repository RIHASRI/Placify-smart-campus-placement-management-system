const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, default: 'student' },
  
  // Profile
  rollNumber: { type: String, unique: true, sparse: true },
  department: { 
    type: String, 
    enum: ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIDS', 'AIML', 'Other'],
  },
  year: { type: Number, enum: [1, 2, 3, 4] },
  cgpa: { type: Number, min: 0, max: 10 },
  phone: { type: String },
  dateOfBirth: { type: Date },
  address: { type: String },
  
  // Skills & Academics
  skills: [{ type: String }],
  projects: [{
    title: String,
    description: String,
    techStack: [String],
    link: String,
  }],
  certifications: [{
    name: String,
    issuer: String,
    year: Number,
    link: String,
  }],
  internships: [{
    company: String,
    role: String,
    duration: String,
    description: String,
  }],
  
  // Links
  github: { type: String },
  linkedin: { type: String },
  portfolio: { type: String },
  
  // Resume
  resume: { type: String }, // file path
  resumeOriginalName: { type: String },
  
  // Status
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  placementStatus: { 
    type: String, 
    enum: ['not_placed', 'placed'], 
    default: 'not_placed' 
  },
  
  // 10th & 12th
  tenth: { percentage: Number, board: String, year: Number },
  twelfth: { percentage: Number, board: String, year: Number },
  
  profilePicture: { type: String },
}, { timestamps: true });

// Hash password before save
studentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

studentSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

studentSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Student', studentSchema);
