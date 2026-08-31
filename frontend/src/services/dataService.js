import api from "./api";

const crud = (base) => ({
  list: (params) => api.get(base, { params }),
  getById: (id) => api.get(`${base}/${id}`),
  create: (data) => api.post(base, data),
  update: (id, data) => api.patch(`${base}/${id}`, data),
  remove: (id) => api.delete(`${base}/${id}`),
});

export const weddingService = {
  ...crud("/weddings"),
  assignPlanner: (id, data) => api.patch(`/weddings/${id}/assign-planner`, data),
  choosePlanner: (id, plannerId) => api.patch(`/weddings/${id}/choose-planner`, { plannerId }),
};

export const coupleService = crud("/couples");
export const guestService = crud("/guests");
export const vendorService = {
  ...crud("/vendors"),
  listPublic: (params) => api.get("/vendors/public", { params }),
};
export const venueService = {
  ...crud("/venues"),
  listPublic: (params) => api.get("/venues/public", { params }),
  availableVenues: (date) => api.get("/venues/available", { params: { date } }),
};
export const invitationService = crud("/invitations");
export const invitationTemplateService = crud("/invitation-templates");
export const rsvpService = crud("/rsvps");
export const seatingTableService = crud("/seating-tables");
export const seatingAssignmentService = crud("/seating-assignments");
export const budgetService = crud("/budgets");
export const expenseService = crud("/expenses");
export const paymentService = {
  ...crud("/payments"),
  dummyPay: (id, outcome) => api.post(`/payments/${id}/dummy-pay`, { outcome }),
  khaltiInitiate: (data) => api.post("/payments/khalti/initiate", data),
  khaltiVerify: (pidx) => api.post("/payments/khalti/verify", { pidx }),
  khaltiCallback: (pidx) => api.post("/payments/khalti/callback", { pidx }),
  khaltiStatus: (pidx) => api.get("/payments/khalti/status", { params: { pidx } }),
  khaltiPay: ({ weddingId, amount, returnUrl, notes }) => api.post("/payments/khalti/initiate", { weddingId, amount, returnUrl, notes }),
};
export const taskService = crud("/tasks");
export const calendarEventService = crud("/calendar-events");
export const reportService = {
  ...crud("/reports"),
  generate: (data) => api.post("/reports/generate", data),
};
export const notificationService = {
  ...crud("/notifications"),
  markAllRead: () => api.patch("/notifications/read-all"),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  unreadCount: () => api.get("/notifications/unread-count"),
  broadcast: (data) => api.post("/notifications/broadcast", data),
};
export const bookingRequestService = {
  ...crud("/booking-requests"),
  createPublic: (data) => api.post("/booking-requests/public", data),
  khaltiInitiate: (data) => api.post("/booking-requests/booking-khalti/initiate", data),
  khaltiVerify: (data) => api.post("/booking-requests/booking-khalti/verify", data),
  khaltiStatus: (bookingRequestId) => api.get("/booking-requests/booking-khalti/status", { params: { bookingRequestId } }),
};
export const weddingVendorService = crud("/wedding-vendors");
export const vendorReviewService = {
  ...crud("/vendor-reviews"),
  listPublic: (params) => api.get("/vendor-reviews/public", { params }),
};
export const noticeService = crud("/notices");
export const clientPortalService = {
  ...crud("/client-portals"),
  getMy: () => api.get("/client-portals/my"),
  payDeposit: (data) => api.post("/client-portals/pay-deposit", data),
};

export const publicInfoService = {
  services: () => api.get("/public-info/services"),
  stats: () => api.get("/public-info/stats"),
  testimonials: (params) => api.get("/public-info/testimonials", { params }),
  planners: () => api.get("/public-info/planners"),
};

export const dashboardService = {
  get: () => api.get("/dashboard"),
};

export const uploadService = {
  image: (formData) => api.post("/uploads/images", formData, { headers: { "Content-Type": "multipart/form-data" } }),
};
