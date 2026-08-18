const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');
const service = require('./auth.service');

exports.register = asyncHandler(async (req, res) => {
  const result = await service.register(req.body);
  ApiResponse.success(res, result, 'Registration successful', 201);
});
exports.login = asyncHandler(async (req, res) => {
  const result = await service.login(req.body.email, req.body.password);
  ApiResponse.success(res, result, 'Login successful');
});
exports.refresh = asyncHandler(async (req, res) => {
  const tokens = await service.refresh(req.body.refreshToken);
  ApiResponse.success(res, tokens, 'Token refreshed');
});
exports.logout = asyncHandler(async (req, res) => {
  ApiResponse.success(res, null, 'Logged out. Remove tokens on the client.');
});
exports.me = asyncHandler(async (req, res) => ApiResponse.success(res, req.user, 'Profile fetched'));
exports.forgotPassword = asyncHandler(async (req, res) => {
  await service.forgotPassword(req.body.email);
  ApiResponse.success(res, null, 'If the email exists, a reset OTP has been sent');
});
exports.resetPassword = asyncHandler(async (req, res) => {
  await service.resetPassword(req.body.email, req.body.otp, req.body.password);
  ApiResponse.success(res, null, 'Password reset successful');
});
exports.changePassword = asyncHandler(async (req, res) => {
  await service.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
  ApiResponse.success(res, null, 'Password changed successfully');
});
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await service.updateProfile(req.user.id, req.body);
  ApiResponse.success(res, user, 'Profile updated');
});
exports.updatePhoto = asyncHandler(async (req, res) => {
  const fileUrl = `/uploads/${req.file.filename}`;
  const user = await service.updateProfile(req.user.id, { profilePhoto: fileUrl });
  ApiResponse.success(res, user, 'Profile photo uploaded');
});
