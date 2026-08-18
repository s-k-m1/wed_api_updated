const jwt = require('jsonwebtoken');
const env = require('../config/env');

const tokenPayload = (user) => ({ id: user.id, role: user.role, email: user.email });

function generateAccessToken(user) {
  return jwt.sign(tokenPayload(user), env.jwt.accessSecret, { expiresIn: env.jwt.accessExpiresIn });
}

function generateRefreshToken(user) {
  return jwt.sign(tokenPayload(user), env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpiresIn });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

module.exports = { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken };
