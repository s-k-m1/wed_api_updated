const router = require('express').Router();
const { protect } = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/rbac.middleware');
const validate = require('../../middleware/validate.middleware');
const { body } = require('express-validator');
const controller = require('./setting.controller');

const createValidation = [
  body('key').isString().trim().notEmpty().withMessage('key is required'),
  body('value').optional({ nullable: true }),
  body('label').optional({ nullable: true }).isString(),
];

const updateValidation = [
  body('value').optional({ nullable: true }),
  body('label').optional({ nullable: true }).isString(),
];

// Public read access so the frontend can be configured dynamically
router.get('/public', controller.listPublic);
router.get('/', protect, authorize('ADMIN'), controller.list);
router.get('/:key', protect, authorize('ADMIN'), controller.getByKey);
router.post('/', protect, authorize('ADMIN'), createValidation, validate, controller.create);
router.patch('/:key', protect, authorize('ADMIN'), updateValidation, validate, controller.update);
router.delete('/:key', protect, authorize('ADMIN'), controller.remove);

module.exports = router;
