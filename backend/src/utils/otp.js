function createOtp(length = 6) {
  return String(Math.floor(10 ** (length - 1) + Math.random() * 9 * 10 ** (length - 1)));
}

function otpExpiry(minutes = 10) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

module.exports = { createOtp, otpExpiry };
