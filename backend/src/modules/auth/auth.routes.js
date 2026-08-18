const router = require('express').Router();

const controller = require('./auth.controller');
const validation = require('./auth.validation');
const validate = require('../../middleware/validate.middleware');
const { protect } = require('../../middleware/auth.middleware');
const { upload } = require('../../middleware/upload.middleware');

/**
 * @route   GET /auth
 * @desc    Auth module health check
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Auth module is running',
    endpoints: {
      register: 'POST /register',
      login: 'POST /login',
      refresh: 'POST /refresh',
      logout: 'POST /logout',
      forgotPassword: 'POST /forgot-password',
      resetPassword: 'POST /reset-password',
      changePassword: 'POST /change-password',
      me: 'GET /me',
      updateProfile: 'PATCH /profile',
      updatePhoto: 'PATCH /profile/photo'
    }
  });
});

/**
 * AUTH ROUTES
 */

// Register user
router.post('/register', validation.register, validate, controller.register);

// Login user
router.post('/login', validation.login, validate, controller.login);

// Refresh token
router.post('/refresh', validation.refresh, validate, controller.refresh);

// Logout user
router.post('/logout', protect, controller.logout);

// Forgot password
router.post('/forgot-password', validation.forgotPassword, validate, controller.forgotPassword);

// Reset password
router.post('/reset-password', validation.resetPassword, validate, controller.resetPassword);

// Change password (logged in user)
router.post('/change-password', protect, validation.changePassword, validate, controller.changePassword);

// Get current user
router.get('/me', protect, controller.me);

// Update profile
router.patch('/profile', protect, validation.updateProfile, validate, controller.updateProfile);

// Update profile photo
router.patch('/profile/photo', protect, upload.single('image'), controller.updatePhoto);

module.exports = router;