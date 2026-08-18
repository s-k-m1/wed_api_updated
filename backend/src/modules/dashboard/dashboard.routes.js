const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const controller = require('./dashboard.controller');

router.get('/', protect, controller.getDashboard);

module.exports = router;
