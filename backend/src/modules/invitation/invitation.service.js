const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { logAudit } = require('../../utils/audit');
const { sendMail } = require('../../services/email.service');

const config = getModelConfig("Invitation");

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmailHtml(guest, wedding, template, message) {
  const couple = wedding.couple;
  const names = couple ? `${couple.groomName || 'Groom'} & ${couple.brideName || 'Bride'}` : wedding.title || 'The Wedding';
  const date = wedding.weddingDate
    ? new Date(wedding.weddingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : '—';
  const venue = wedding.venue ? `${escapeHtml(wedding.venue.venueName)}${wedding.venue.location ? `, ${escapeHtml(wedding.venue.location)}` : ''}` : '—';
  const body = escapeHtml(message || '').replace(/\n/g, '<br/>');
  return `
    <div style="background:#faf6ef;padding:28px 16px;font-family:Georgia,serif;color:#3d2b1f;">
      <div style="max-width:560px;margin:0 auto;background:#fffdf8;border:1px solid #e5d9c3;border-radius:16px;overflow:hidden;text-align:center;">
        <div style="background:linear-gradient(135deg,#7c2d12,#b45309,#fcd34d);padding:26px 20px;">
          <div style="font-size:26px;color:#ffe9b3;">&#10022;</div>
          <h1 style="margin:8px 0 0;font-size:22px;letter-spacing:2px;color:#fff;text-transform:uppercase;">${escapeHtml(names)}</h1>
          <p style="margin:6px 0 0;font-size:11px;letter-spacing:3px;color:#ffe9b3;text-transform:uppercase;">Together with their families</p>
        </div>
        <div style="padding:24px 28px;">
          <p style="font-size:13px;letter-spacing:2px;color:#a4713a;text-transform:uppercase;margin:0 0 10px;">${escapeHtml(template ? template.templateName : '')}</p>
          <div style="font-size:14px;line-height:1.9;color:#5b4632;">${body || `<p>Dear ${escapeHtml(guest.fullName)}, we joyfully invite you to the wedding of ${escapeHtml(names)}.</p>`}</div>
          <div style="margin:18px 0;border-top:1px solid #e5d9c3;position:relative;height:1px;">
            <span style="position:absolute;left:50%;top:-9px;transform:translateX(-50%);background:#fffdf8;padding:0 10px;font-size:14px;color:#a4713a;">&#10084;</span>
          </div>
          <p style="margin:4px 0;font-size:14px;color:#3d2b1f;"><strong>Date:</strong> ${date}</p>
          <p style="margin:4px 0;font-size:14px;color:#3d2b1f;"><strong>Venue:</strong> ${venue}</p>
          <p style="margin:18px 0 0;font-size:11px;letter-spacing:3px;color:#a4713a;text-transform:uppercase;">Kindly RSVP</p>
        </div>
      </div>
    </div>`;
}

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: async (user, data) => {
    const guest = data.guestId
      ? await prisma.guest.findUnique({ where: { id: data.guestId } })
      : null;
    if (!guest) throw new ApiError(400, 'A guest with an email is required to send the invitation');

    const wedding = await prisma.wedding.findUnique({
      where: { id: data.weddingId || guest.weddingId },
      include: { couple: true, venue: true },
    });
    if (!wedding) throw new ApiError(400, 'Wedding not found');
    if (wedding.id !== guest.weddingId) {
      throw new ApiError(400, 'Guest does not belong to this wedding');
    }

    const template = data.templateId
      ? await prisma.invitationTemplate.findUnique({ where: { id: data.templateId } })
      : null;

    if (data.invitationType !== 'PRINTED') {
      if (!guest.email || !String(guest.email).trim()) {
        throw new ApiError(400, `Email is required to send the invitation to ${guest.fullName}`);
      }
    }

    const invitation = await crud.create(config, user, {
      weddingId: wedding.id,
      guestId: guest.id,
      templateId: template?.id || null,
      invitationType: data.invitationType || 'DIGITAL',
      sentDate: new Date(),
      status: 'SENT',
    });

    if (invitation.invitationType !== 'PRINTED') {
      const names = wedding.couple
        ? `${wedding.couple.groomName || ''} & ${wedding.couple.brideName || ''}`.replace(/^ & | & $/g, '') || wedding.title
        : wedding.title;
      const mail = await sendMail({
        to: guest.email,
        subject: `Wedding Invitation — ${names}`,
        html: buildEmailHtml(guest, wedding, template, data.message),
      });
      await logAudit({
        actorId: user?.id,
        action: 'INVITATION_SENT',
        entity: 'Invitation',
        entityId: invitation.id,
        description: `Digital invitation sent to ${guest.fullName} (${guest.email})${mail?.previewOnly ? ' — SMTP not configured, preview only' : ''}`,
        newValue: { guestEmail: guest.email, template: template?.templateName || null, weddingId: wedding.id },
      });
    }

    return invitation;
  },
  update: (user, id, data) => crud.update(config, user, id, data),
  remove: (user, id) => crud.remove(config, user, id),
};
