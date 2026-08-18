const router = require('express').Router();
const { upload } = require('../../middleware/upload.middleware');
const { protect } = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/rbac.middleware');
const ApiResponse = require('../../utils/ApiResponse');

router.post('/images', protect, authorize('ADMIN', 'PLANNER'), upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  return ApiResponse.success(res, {
    filename: req.file.filename,
    url: `/uploads/${req.file.filename}`,
    mimetype: req.file.mimetype,
    size: req.file.size,
  }, 'File uploaded', 201);
});

module.exports = router;
