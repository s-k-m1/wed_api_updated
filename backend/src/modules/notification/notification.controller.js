const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const notificationService = require('./notification.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Notification");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await notificationService.list(req.user, req.query);
    ApiResponse.success(res, result.items, 'Notification list fetched', 200, result.meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const item = await notificationService.getById(req.user, req.params.id);
    ApiResponse.success(res, item, 'Notification fetched');
  }),
  update: asyncHandler(async (req, res) => {
    const item = await notificationService.update(req.user, req.params.id, req.body);
    ApiResponse.success(res, item, 'Notification updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const item = await notificationService.remove(req.user, req.params.id);
    ApiResponse.success(res, item, 'Notification deleted');
  }),
  markAsRead: asyncHandler(async (req, res) => {
    const item = await notificationService.markAsRead(req.user, req.params.id);
    ApiResponse.success(res, item, 'Notification marked as read');
  }),
  markAllAsRead: asyncHandler(async (req, res) => {
    const item = await notificationService.markAllAsRead(req.user);
    ApiResponse.success(res, item, 'All notifications marked as read');
  }),
  unreadCount: asyncHandler(async (req, res) => {
    const result = await notificationService.unreadCount(req.user);
    ApiResponse.success(res, result, 'Unread notification count fetched');
  }),
  broadcast: asyncHandler(async (req, res) => {
    const result = await notificationService.broadcast(req.user.id, req.body);
    ApiResponse.success(res, result, `Notification sent to ${result.count} user(s)`, 201);
  }),
};
