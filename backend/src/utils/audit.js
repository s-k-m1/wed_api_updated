const prisma = require('../config/prisma');

function stringify(value) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

async function logAudit({ actorId = null, action, entity, entityId = null, description, prevValue = null, newValue = null }) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        entity,
        entityId,
        description,
        prevValue: stringify(prevValue),
        newValue: stringify(newValue),
      },
    });
  } catch (error) {
    // Audit logging must never break the main operation
    console.error('Audit log write failed:', error.message);
  }
}

module.exports = { logAudit };
