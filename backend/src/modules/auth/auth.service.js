const bcrypt = require('bcrypt');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../../utils/token');
const { createOtp, otpExpiry } = require('../../utils/otp');
const { sendMail } = require('../../services/email.service');
const { sanitizeRecord } = require('../common/crud.service');

function issueTokens(user) {
  return { accessToken: generateAccessToken(user), refreshToken: generateRefreshToken(user) };
}

async function register(payload) {
  const existing = await prisma.user.findUnique({ where: { email: payload.email } });
  if (existing) throw new ApiError(409, 'Email is already registered');
  const hashed = await bcrypt.hash(payload.password, env.bcryptSaltRounds);
  const user = await prisma.user.create({
    data: {
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      password: hashed,
      role: 'CLIENT',
    },
  });
  return { user: sanitizeRecord('User', user), tokens: issueTokens(user) };
}

async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, 'Invalid email or password');
  if (user.status !== 'ACTIVE') throw new ApiError(403, 'Account is not active');
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new ApiError(401, 'Invalid email or password');
  return { user: sanitizeRecord('User', user), tokens: issueTokens(user) };
}

async function refresh(refreshToken) {
  const decoded = verifyRefreshToken(refreshToken);
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user || user.status !== 'ACTIVE') throw new ApiError(401, 'Invalid refresh token');
  return issueTokens(user);
}

async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { sent: true };
  const otp = createOtp();
  const hashedOtp = await bcrypt.hash(otp, env.bcryptSaltRounds);
  await prisma.user.update({ where: { id: user.id }, data: { otp: hashedOtp, otpExpiry: otpExpiry(10) } });
  await sendMail({ to: email, subject: 'Wedding Planner password reset OTP', text: `Your reset OTP is ${otp}. It expires in 10 minutes.` });
  return { sent: true };
}

async function resetPassword(email, otp, password) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.otp || !user.otpExpiry || user.otpExpiry < new Date()) throw new ApiError(400, 'Invalid or expired OTP');
  const ok = await bcrypt.compare(otp, user.otp);
  if (!ok) throw new ApiError(400, 'Invalid or expired OTP');
  const hashed = await bcrypt.hash(password, env.bcryptSaltRounds);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed, otp: null, otpExpiry: null } });
  return { reset: true };
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const ok = await bcrypt.compare(currentPassword, user.password);
  if (!ok) throw new ApiError(400, 'Current password is incorrect');
  const hashed = await bcrypt.hash(newPassword, env.bcryptSaltRounds);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  return { changed: true };
}

async function updateProfile(userId, payload) {
  const data = {};
  ['fullName', 'phone', 'profilePhoto'].forEach((field) => {
    if (payload[field] !== undefined) data[field] = payload[field];
  });
  const user = await prisma.user.update({ where: { id: userId }, data });
  return sanitizeRecord('User', user);
}

module.exports = { register, login, refresh, forgotPassword, resetPassword, changePassword, updateProfile };
