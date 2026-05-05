const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const recruiterSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, default: 'recruiter' },
  
  // Company Profile
  companyName: { type: String, required: true },
  companyDescription: { type: String },
  website: { type: String },
  industry: { 
    type: String, 
    enum: ['IT', 'Finance', 'Consulting', 'Manufacturing', 'Healthcare', 'E-Commerce', 'Startup', 'PSU', 'Other'] 
  },
  logo: { type: String },
  headquarters: { type: String },
  companySize: { type: String },
  foundedYear: { type: Number },
  
  // Contact
  phone: { type: String },
  designation: { type: String },
  
  // Status
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

recruiterSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

recruiterSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

recruiterSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Recruiter', recruiterSchema);
