const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

// Approvals
router.get('/pending/students', ctrl.getPendingStudents);
router.put('/approve/student/:id', ctrl.approveStudent);
router.put('/reject/student/:id', ctrl.rejectStudent);
router.get('/pending/recruiters', ctrl.getPendingRecruiters);
router.put('/approve/recruiter/:id', ctrl.approveRecruiter);
router.get('/pending/jobs', ctrl.getPendingJobs);
router.put('/approve/job/:id', ctrl.approveJob);

// Data
router.get('/students', ctrl.getAllStudents);
router.get('/recruiters', ctrl.getAllRecruiters);
router.get('/jobs', ctrl.getAllJobs);
router.get('/applications', ctrl.getAllApplications);
router.get('/analytics', ctrl.getAnalytics);

// Preparation guides
router.post('/preparation', ctrl.createPreparationGuide);
router.put('/preparation/:id', ctrl.updatePreparationGuide);
router.delete('/preparation/:id', ctrl.deletePreparationGuide);

module.exports = router;
