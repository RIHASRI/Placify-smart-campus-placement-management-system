const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Recruiter = require('../models/Recruiter');
const Admin = require('../models/Admin');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let user;
    if (decoded.role === 'student') {
      user = await Student.findById(decoded.id).select('-password');
    } else if (decoded.role === 'recruiter') {
      user = await Recruiter.findById(decoded.id).select('-password');
    } else if (decoded.role === 'admin') {
      user = await Admin.findById(decoded.id).select('-password');
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.user = user;
    req.role = decoded.role;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Role '${req.role}' is not authorized to access this route` 
      });
    }
    next();
  };
};

const requireApproved = (req, res, next) => {
  if (req.role === 'student' && !req.user.isApproved) {
    return res.status(403).json({ success: false, message: 'Your account is pending admin approval' });
  }
  if (req.role === 'recruiter' && !req.user.isApproved) {
    return res.status(403).json({ success: false, message: 'Your company is pending admin approval' });
  }
  next();
};

module.exports = { protect, authorize, requireApproved };
