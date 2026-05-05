const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

router.get('/:id', protect, async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate('student', '-password')
      .populate({ path: 'job', populate: { path: 'recruiter', select: 'companyName logo' } });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
