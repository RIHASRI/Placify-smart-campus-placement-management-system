const express = require('express');
const router = express.Router();
const { registerStudent, registerRecruiter, login, getMe, seedAdmin } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register/student', registerStudent);
router.post('/register/recruiter', registerRecruiter);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/seed-admin', seedAdmin);

module.exports = router;
