const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/recruiterController');
const { protect, authorize } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

router.use(protect, authorize('recruiter'));

router.get('/profile', ctrl.getProfile);
router.put('/profile', ctrl.updateProfile);
router.post('/logo', uploadImage.single('logo'), ctrl.uploadLogo);
router.post('/jobs', ctrl.postJob);
router.get('/jobs', ctrl.getMyJobs);
router.put('/jobs/:jobId', ctrl.updateJob);
router.get('/jobs/:jobId/applicants', ctrl.getJobApplicants);
router.get('/jobs/:jobId/eligible', ctrl.getEligibleStudents);
router.get('/applications', ctrl.getAllApplications);
router.put('/applications/:applicationId/status', ctrl.updateApplicationStatus);

module.exports = router;
