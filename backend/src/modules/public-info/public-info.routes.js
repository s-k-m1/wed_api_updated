const router = require('express').Router();
const controller = require('./public-info.controller');

router.get('/services', controller.services);
router.get('/stats', controller.stats);
router.get('/testimonials', controller.testimonials);
router.get('/planners', controller.planners);

module.exports = router;
