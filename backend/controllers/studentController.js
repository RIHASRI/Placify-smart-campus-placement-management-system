const Student = require('../models/Student');
const Application = require('../models/Application');
const Job = require('../models/Job');
const path = require('path');

// @desc    Get student profile
exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id).select('-password');
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update student profile
exports.updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name', 'phone', 'department', 'year', 'cgpa', 'rollNumber',
      'skills', 'projects', 'certifications', 'internships',
      'github', 'linkedin', 'portfolio', 'address', 'dateOfBirth',
      'tenth', 'twelfth'
    ];
    
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    
    const student = await Student.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true
    }).select('-password');
    
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Upload resume
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    
    const resumePath = `/uploads/resumes/${req.file.filename}`;
    
    const student = await Student.findByIdAndUpdate(req.user._id, {
      resume: resumePath,
      resumeOriginalName: req.file.originalname,
    }, { new: true }).select('-password');
    
    res.json({ success: true, message: 'Resume uploaded successfully', data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get eligible jobs for student
exports.getEligibleJobs = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);
    
    const jobs = await Job.find({ 
      status: 'active', 
      isApproved: true,
      deadline: { $gte: new Date() }
    }).populate('recruiter', 'companyName logo industry website');
    
    const eligibleJobs = jobs.filter(job => {
      const e = job.eligibility;
      
      // CGPA check
      if (e.minCGPA && student.cgpa < e.minCGPA) return false;
      
      // Department check
      if (e.departments && e.departments.length > 0 && !e.departments.includes(student.department)) return false;
      
      // Year check
      if (e.years && e.years.length > 0 && !e.years.includes(student.year)) return false;
      
      // 10th percentage
      if (e.tenthPercentage && student.tenth && student.tenth.percentage < e.tenthPercentage) return false;
      
      // 12th percentage
      if (e.twelfthPercentage && student.twelfth && student.twelfth.percentage < e.twelfthPercentage) return false;
      
      return true;
    });
    
    // Get applied job IDs for this student
    const applications = await Application.find({ student: req.user._id }).select('job status');
    const appliedMap = {};
    applications.forEach(app => { appliedMap[app.job.toString()] = app.status; });
    
    const jobsWithStatus = eligibleJobs.map(job => ({
      ...job.toObject(),
      applicationStatus: appliedMap[job._id.toString()] || null,
    }));
    
    res.json({ success: true, data: jobsWithStatus, total: jobsWithStatus.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Apply for a job
exports.applyJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const student = await Student.findById(req.user._id);
    
    if (!student.isApproved) {
      return res.status(403).json({ success: false, message: 'Account not approved yet' });
    }
    
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.status !== 'active') return res.status(400).json({ success: false, message: 'Job is not active' });
    if (new Date(job.deadline) < new Date()) return res.status(400).json({ success: false, message: 'Application deadline passed' });
    
    // Check existing application
    const existing = await Application.findOne({ student: req.user._id, job: jobId });
    if (existing) return res.status(400).json({ success: false, message: 'Already applied to this job' });
    
    const application = await Application.create({
      student: req.user._id,
      job: jobId,
      recruiter: job.recruiter,
      resumeSnapshot: student.resume,
      stageHistory: [{ stage: 'Applied', status: 'applied' }],
    });
    
    // Increment application count
    await Job.findByIdAndUpdate(jobId, { $inc: { totalApplications: 1 } });
    
    res.status(201).json({ success: true, message: 'Application submitted successfully', data: application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get student's applications
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate({
        path: 'job',
        populate: { path: 'recruiter', select: 'companyName logo industry' }
      })
      .sort('-createdAt');
    
    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Withdraw application
exports.withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    
    const application = await Application.findOne({ _id: applicationId, student: req.user._id });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    if (['selected', 'rejected'].includes(application.status)) {
      return res.status(400).json({ success: false, message: 'Cannot withdraw a finalized application' });
    }
    
    application.status = 'withdrawn';
    application.isWithdrawn = true;
    await application.save();
    
    res.json({ success: true, message: 'Application withdrawn' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
