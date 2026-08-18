const router = require('express').Router();
const prisma = require('../../config/prisma');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const { protect } = require('../../middleware/auth.middleware');
const notificationService = require('./notification.service');

router.patch('/read-all', protect, asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user);
  ApiResponse.success(res, result, 'All notifications marked as read');
}));

router.patch('/:id/read', protect, asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.user, req.params.id);
  ApiResponse.success(res, notification, 'Notification marked as read');
}));

module.exports = router;
