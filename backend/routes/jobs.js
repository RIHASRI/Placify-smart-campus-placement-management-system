const express = require('express');
const router = express.Router();
const Job = require('../models/Job');

// Public job listing (for browsing without auth)
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'active', isApproved: true })
      .populate('recruiter', 'companyName logo industry website headquarters')
      .sort('-createdAt');
    res.json({ success: true, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('recruiter', 'companyName logo industry website headquarters companyDescription');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
