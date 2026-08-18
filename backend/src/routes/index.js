const router = require('express').Router();

/**
 * Base API route (FIX for GET /api/v1 error)
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Wedding Planner API v1 is running',
    endpoints: [
      '/auth',
      '/dashboard',
      '/users',
      '/booking-requests',
      '/weddings',
      '/couples',
      '/venues',
      '/guests',
      '/invitations',
      '/rsvps',
      '/vendors',
      '/tasks',
      '/payments'
    ]
  });
});

/**
 * Module Routes
 */
router.use('/auth', require('../modules/auth/auth.routes'));
router.use('/dashboard', require('../modules/dashboard/dashboard.routes'));
router.use('/uploads', require('../modules/upload/upload.routes'));
router.use('/users', require('../modules/user/user.routes'));
router.use('/booking-requests', require('../modules/booking-request/booking-request.routes'));
router.use('/weddings', require('../modules/wedding/wedding.routes'));
router.use('/couples', require('../modules/couple/couple.routes'));
router.use('/venues', require('../modules/venue/venue.routes'));
router.use('/guests', require('../modules/guest/guest.routes'));
router.use('/invitation-templates', require('../modules/invitation-template/invitation-template.routes'));
router.use('/invitations', require('../modules/invitation/invitation.routes'));
router.use('/rsvps', require('../modules/rsvp/rsvp.routes'));
router.use('/seating-tables', require('../modules/seating-table/seating-table.routes'));
router.use('/seating-assignments', require('../modules/seating-assignment/seating-assignment.routes'));
router.use('/vendors', require('../modules/vendor/vendor.routes'));
router.use('/vendor-reviews', require('../modules/vendor-review/vendor-review.routes'));
router.use('/wedding-vendors', require('../modules/wedding-vendor/wedding-vendor.routes'));
router.use('/budgets', require('../modules/budget/budget.routes'));
router.use('/expenses', require('../modules/expense/expense.routes'));
router.use('/payments', require('../modules/payment/payment.routes'));
router.use('/tasks', require('../modules/task/task.routes'));
router.use('/calendar-events', require('../modules/calendar-event/calendar-event.routes'));
router.use('/reports', require('../modules/report/report.routes'));
router.use('/notifications', require('../modules/notification/notification.routes'));
router.use('/notices', require('../modules/notice/notice.routes'));
router.use('/client-portals', require('../modules/client-portal/client-portal.routes'));
router.use('/public-info', require('../modules/public-info/public-info.routes'));
router.use('/settings', require('../modules/setting/setting.routes'));

module.exports = router;