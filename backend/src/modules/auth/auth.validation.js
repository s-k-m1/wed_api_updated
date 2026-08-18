const { body } = require('express-validator');

const passwordRule = body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters');

exports.register = [
  body('fullName').isString().trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('phone').optional({ nullable: true }).isString(),
  passwordRule,
  body('role').optional().custom((value) => {
    if (value && value !== 'CLIENT') {
      throw new Error('Role cannot be chosen during registration');
    }
    return true;
  }),
];

exports.login = [body('email').isEmail().normalizeEmail(), body('password').isString().notEmpty()];
exports.refresh = [body('refreshToken').isString().notEmpty()];
exports.forgotPassword = [body('email').isEmail().normalizeEmail()];
exports.resetPassword = [body('email').isEmail().normalizeEmail(), body('otp').isString().notEmpty(), body('password').isLength({ min: 8 })];
exports.changePassword = [body('currentPassword').isString().notEmpty(), body('newPassword').isLength({ min: 8 })];
exports.updateProfile = [
  body('fullName').optional().isString().trim().notEmpty(),
  body('phone').optional({ nullable: true }).isString(),
  body('profilePhoto').optional({ nullable: true }).isString(),
];
