const Recruiter = require('../models/Recruiter');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Student = require('../models/Student');

// @desc    Get recruiter profile
exports.getProfile = async (req, res) => {
  try {
    const recruiter = await Recruiter.findById(req.user._id).select('-password');
    res.json({ success: true, data: recruiter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update recruiter profile
exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'companyName', 'companyDescription', 'website', 'industry', 
                     'headquarters', 'companySize', 'foundedYear', 'designation'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    
    const recruiter = await Recruiter.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ success: true, data: recruiter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Upload company logo
exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const logoPath = `/uploads/images/${req.file.filename}`;
    const recruiter = await Recruiter.findByIdAndUpdate(req.user._id, { logo: logoPath }, { new: true }).select('-password');
    res.json({ success: true, data: recruiter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Post a job
exports.postJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, recruiter: req.user._id });
    res.status(201).json({ success: true, message: 'Job posted, awaiting approval', data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get recruiter's jobs
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update job
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, recruiter: req.user._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    
    Object.assign(job, req.body);
    await job.save();
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get applicants for a job
exports.getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, recruiter: req.user._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    
    const applications = await Application.find({ job: req.params.jobId })
      .populate('student', 'name email department year cgpa skills github linkedin resume rollNumber phone')
      .sort('-createdAt');
    
    res.json({ success: true, data: applications, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update application status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, note, interviewDate, interviewLink } = req.body;
    
    const application = await Application.findOne({ 
      _id: req.params.applicationId, 
      recruiter: req.user._id 
    });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    
    application.status = status;
    application.currentStage = status.charAt(0).toUpperCase() + status.slice(1);
    application.recruiterNote = note;
    if (interviewDate) application.interviewDate = interviewDate;
    if (interviewLink) application.interviewLink = interviewLink;
    
    application.stageHistory.push({
      stage: application.currentStage,
      status,
      updatedAt: new Date(),
      note,
    });
    
    // If selected, mark student as placed
    if (status === 'selected') {
      await Student.findByIdAndUpdate(application.student, { placementStatus: 'placed' });
    }
    
    await application.save();
    res.json({ success: true, data: application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get eligible students for a job
exports.getEligibleStudents = async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, recruiter: req.user._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    
    const e = job.eligibility;
    const query = { isApproved: true };
    
    if (e.minCGPA) query.cgpa = { $gte: e.minCGPA };
    if (e.departments && e.departments.length) query.department = { $in: e.departments };
    if (e.years && e.years.length) query.year = { $in: e.years };
    
    const students = await Student.find(query).select('-password');
    res.json({ success: true, data: students, total: students.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all applications for this recruiter
exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find({ recruiter: req.user._id })
      .populate('student', 'name email department year cgpa rollNumber')
      .populate('job', 'title jobType ctc deadline')
      .sort('-createdAt');
    
    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
