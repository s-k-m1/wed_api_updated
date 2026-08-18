const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../utils/logger');

async function sendMail({ to, subject, text, html }) {
  if (!env.mail.host || !env.mail.user || !env.mail.pass) {
    logger.info('SMTP not configured. Email preview:', { to, subject, text });
    return { previewOnly: true };
  }

  const transporter = nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.port === 465,
    auth: { user: env.mail.user, pass: env.mail.pass },
  });

  return transporter.sendMail({ from: env.mail.from, to, subject, text, html });
}

module.exports = { sendMail };
