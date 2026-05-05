const express = require('express');
const router = express.Router();
const { getAllGuides, getGuideById } = require('../controllers/preparationController');

router.get('/', getAllGuides);
router.get('/:id', getGuideById);

module.exports = router;
