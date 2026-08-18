const { getModelConfig } = require('../../data/modelConfigs');
const crud = require('../common/crud.service');
const prisma = require('../../config/prisma');

const config = getModelConfig("VendorReview");

function mapPublic(review) {
  return {
    id: review.id,
    rating: review.rating,
    review: review.review,
    reviewer: review.user?.fullName || 'Anonymous',
    vendorId: review.vendorId,
    vendorName: review.vendor?.vendorName || null,
    category: review.vendor?.category || null,
    createdAt: review.createdAt,
  };
}

module.exports = {
  list: (user, query) => crud.list(config, user, query),
  getById: (user, id) => crud.getById(config, user, id),
  create: (user, data) => crud.create(config, user, data),
  update: (user, id, data) => crud.update(config, user, id, data),
  remove: (user, id) => crud.remove(config, user, id),
  listPublic: async (query) => {
    const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 50);
    const vendorWhere = {};
    if (query.category) vendorWhere.category = query.category;
    if (query.vendorId) vendorWhere.id = query.vendorId;
    const reviews = await prisma.vendorReview.findMany({
      where: { vendor: vendorWhere },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: { select: { fullName: true } },
        vendor: { select: { vendorName: true, category: true } },
      },
    });
    return reviews.map(mapPublic);
  },
};
