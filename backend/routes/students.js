const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');

router.use(protect, authorize('student'));

router.get('/profile', ctrl.getProfile);
router.put('/profile', ctrl.updateProfile);
router.post('/resume', uploadResume.single('resume'), ctrl.uploadResume);
router.get('/jobs', ctrl.getEligibleJobs);
router.post('/jobs/:jobId/apply', ctrl.applyJob);
router.get('/applications', ctrl.getMyApplications);
router.put('/applications/:applicationId/withdraw', ctrl.withdrawApplication);

module.exports = router;
