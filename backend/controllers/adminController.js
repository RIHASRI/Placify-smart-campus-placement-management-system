const Student = require('../models/Student');
const Recruiter = require('../models/Recruiter');
const Job = require('../models/Job');
const Application = require('../models/Application');
const PreparationGuide = require('../models/PreparationGuide');

// Approvals
exports.getPendingStudents = async (req, res) => {
  try {
    const students = await Student.find({ isApproved: false }).select('-password').sort('-createdAt');
    res.json({ success: true, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select('-password');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student approved', data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.rejectStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }).select('-password');
    res.json({ success: true, message: 'Student rejected/deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPendingRecruiters = async (req, res) => {
  try {
    const recruiters = await Recruiter.find({ isApproved: false }).select('-password').sort('-createdAt');
    res.json({ success: true, data: recruiters });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveRecruiter = async (req, res) => {
  try {
    const recruiter = await Recruiter.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select('-password');
    if (!recruiter) return res.status(404).json({ success: false, message: 'Recruiter not found' });
    res.json({ success: true, message: 'Recruiter approved', data: recruiter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPendingJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isApproved: false }).populate('recruiter', 'companyName email').sort('-createdAt');
    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    res.json({ success: true, message: 'Job approved', data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Lists
exports.getAllStudents = async (req, res) => {
  try {
    const { dept, year, status, search } = req.query;
    const query = {};
    if (dept) query.department = dept;
    if (year) query.year = Number(year);
    if (status === 'placed') query.placementStatus = 'placed';
    if (status === 'unplaced') query.placementStatus = 'not_placed';
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    
    const students = await Student.find(query).select('-password').sort('-createdAt');
    res.json({ success: true, data: students, total: students.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await Recruiter.find().select('-password').sort('-createdAt');
    res.json({ success: true, data: recruiters });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate('recruiter', 'companyName logo').sort('-createdAt');
    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('student', 'name email department')
      .populate('job', 'title')
      .populate('recruiter', 'companyName')
      .sort('-createdAt');
    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Analytics
exports.getAnalytics = async (req, res) => {
  try {
    const [totalStudents, totalRecruiters, totalJobs, totalApplications] = await Promise.all([
      Student.countDocuments({ isApproved: true }),
      Recruiter.countDocuments({ isApproved: true }),
      Job.countDocuments({ isApproved: true }),
      Application.countDocuments(),
    ]);
    
    const placedStudents = await Student.countDocuments({ placementStatus: 'placed' });
    const selectedApplications = await Application.countDocuments({ status: 'selected' });
    
    // Dept-wise placement stats
    const deptStats = await Student.aggregate([
      { $match: { isApproved: true } },
      { $group: {
        _id: '$department',
        total: { $sum: 1 },
        placed: { $sum: { $cond: [{ $eq: ['$placementStatus', 'placed'] }, 1, 0] } }
      }}
    ]);
    
    // Company-wise hires
    const companyHires = await Application.aggregate([
      { $match: { status: 'selected' } },
      { $group: { _id: '$recruiter', count: { $sum: 1 } } },
      { $lookup: { from: 'recruiters', localField: '_id', foreignField: '_id', as: 'company' } },
      { $unwind: '$company' },
      { $project: { companyName: '$company.companyName', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    // Monthly application trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyTrend = await Application.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    // Application status breakdown
    const statusBreakdown = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    res.json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalRecruiters,
          totalJobs,
          totalApplications,
          placedStudents,
          placementPercentage: totalStudents ? ((placedStudents / totalStudents) * 100).toFixed(1) : 0,
          selectedApplications,
        },
        deptStats,
        companyHires,
        monthlyTrend,
        statusBreakdown,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Preparation Guides
exports.createPreparationGuide = async (req, res) => {
  try {
    const guide = await PreparationGuide.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: guide });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePreparationGuide = async (req, res) => {
  try {
    const guide = await PreparationGuide.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: guide });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deletePreparationGuide = async (req, res) => {
  try {
    await PreparationGuide.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Guide deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
