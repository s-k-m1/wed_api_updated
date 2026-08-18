const prisma = require('../config/prisma');

async function notify({ recipientId, senderId = null, type = 'SYSTEM', title, message, priority = 'MEDIUM' }) {
  if (!recipientId || !title) return null;
  try {
    return await prisma.notification.create({
      data: { recipientId, senderId, type, title, message, priority },
    });
  } catch (error) {
    console.error('Notification write failed:', error.message);
    return null;
  }
}

module.exports = { notify };
