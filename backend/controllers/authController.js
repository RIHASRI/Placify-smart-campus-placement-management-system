const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Recruiter = require('../models/Recruiter');
const Admin = require('../models/Admin');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @desc    Register student
// @route   POST /api/auth/register/student
exports.registerStudent = async (req, res) => {
  try {
    const { name, email, password, department, year, cgpa, rollNumber } = req.body;
    
    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    
    const student = await Student.create({ name, email, password, department, year, cgpa, rollNumber });
    const token = generateToken(student._id, 'student');
    
    res.status(201).json({
      success: true,
      message: 'Registration successful! Awaiting admin approval.',
      token,
      user: student.toSafeObject(),
      role: 'student',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Register recruiter
// @route   POST /api/auth/register/recruiter
exports.registerRecruiter = async (req, res) => {
  try {
    const { name, email, password, companyName, industry, website, designation } = req.body;
    
    const exists = await Recruiter.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    
    const recruiter = await Recruiter.create({ name, email, password, companyName, industry, website, designation });
    const token = generateToken(recruiter._id, 'recruiter');
    
    res.status(201).json({
      success: true,
      message: 'Company registered! Awaiting admin approval.',
      token,
      user: recruiter.toSafeObject(),
      role: 'recruiter',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Login (all roles)
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide email, password and role' });
    }
    
    let user;
    if (role === 'student') user = await Student.findOne({ email });
    else if (role === 'recruiter') user = await Recruiter.findOne({ email });
    else if (role === 'admin') user = await Admin.findOne({ email });
    else return res.status(400).json({ success: false, message: 'Invalid role' });
    
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated' });
    
    const token = generateToken(user._id, role);
    
    res.json({
      success: true,
      token,
      user: user.toSafeObject(),
      role,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user, role: req.role });
};

// @desc    Seed admin (run once)
// @route   POST /api/auth/seed-admin
exports.seedAdmin = async (req, res) => {
  try {
    const exists = await Admin.findOne({ email: 'admin@placify.com' });
    if (exists) return res.status(400).json({ message: 'Admin already exists' });
    
    const admin = await Admin.create({
      name: 'Super Admin',
      email: 'admin@placify.com',
      password: 'admin123',
    });
    
    res.json({ success: true, message: 'Admin created: admin@placify.com / admin123' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
