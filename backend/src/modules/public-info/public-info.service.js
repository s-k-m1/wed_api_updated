const prisma = require('../../config/prisma');

function num(v) {
  return v !== null && v !== undefined ? Number(v) : null;
}

module.exports = {
  services: async () => {
    const groups = await prisma.vendor.groupBy({
      by: ['category'],
      where: { approvalStatus: 'APPROVED' },
      _count: { category: true },
      _min: { startingPrice: true },
      _max: { averageRating: true },
      orderBy: { category: 'asc' },
    });
    const vendors = await prisma.vendor.findMany({
      where: { approvalStatus: 'APPROVED' },
      select: { category: true, logo: true, averageRating: true },
    });
    const bestByCategory = {};
    for (const v of vendors) {
      const current = bestByCategory[v.category];
      if (!current || (v.averageRating ?? -1) > (current.rating ?? -1)) {
        bestByCategory[v.category] = { image: v.logo, rating: v.averageRating };
      }
    }
    return groups.map((g) => ({
      category: g.category,
      vendorCount: g._count.category,
      startingFrom: num(g._min.startingPrice),
      topRating: num(g._max.averageRating),
      image: bestByCategory[g.category]?.image || null,
    }));
  },
  stats: async () => {
    const [weddings, completedWeddings, clients, vendors, venues] = await Promise.all([
      prisma.wedding.count(),
      prisma.wedding.count({ where: { status: 'COMPLETED' } }),
      prisma.user.count({ where: { role: 'CLIENT' } }),
      prisma.vendor.count({ where: { approvalStatus: 'APPROVED' } }),
      prisma.venue.count({ where: { approvalStatus: 'APPROVED' } }),
    ]);
    return { weddings, completedWeddings, clients, vendors, venues };
  },
  testimonials: async (query) => {
    const limit = Math.min(Math.max(Number(query?.limit) || 6, 1), 12);
    const reviews = await prisma.vendorReview.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: { select: { fullName: true } },
        vendor: { select: { vendorName: true } },
      },
    });
    return reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.review,
      reviewer: r.user.fullName,
      vendor: r.vendor.vendorName,
      createdAt: r.createdAt,
    }));
  },
  planners: async () => {
    const planners = await prisma.user.findMany({
      where: { role: 'PLANNER', status: 'ACTIVE' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        profilePhoto: true,
        _count: { select: { clients: true, weddingsPlanned: true } },
      },
      orderBy: { fullName: 'asc' },
    });
    return planners.map((p) => ({
      id: p.id,
      fullName: p.fullName,
      email: p.email,
      phone: p.phone,
      profilePhoto: p.profilePhoto,
      clientsCount: p._count.clients,
      weddingsCount: p._count.weddingsPlanned,
    }));
  },
};
