const PreparationGuide = require('../models/PreparationGuide');

exports.getAllGuides = async (req, res) => {
  try {
    const guides = await PreparationGuide.find({ isPublished: true }).select('-interviewQuestions').sort('-createdAt');
    res.json({ success: true, data: guides });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getGuideById = async (req, res) => {
  try {
    const guide = await PreparationGuide.findById(req.params.id);
    if (!guide) return res.status(404).json({ success: false, message: 'Guide not found' });
    res.json({ success: true, data: guide });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
