const { getModelConfig } = require('../../data/modelConfigs');
const createController = require('../common/crud.controller.factory');
const weddingService = require('./wedding.service');
const prisma = require('../../config/prisma');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

const config = getModelConfig("Wedding");

const baseController = createController(config);

module.exports = {
  ...baseController,
  list: asyncHandler(async (req, res) => {
    const result = await weddingService.list(req.user, req.query);
    const { items, meta } = result;
    return ApiResponse.success(res, items, 'Wedding list fetched', 200, meta);
  }),
  assignPlanner,
  choosePlanner,
  getCompletedWeddings,
};

async function assignPlanner(req, res, next) {
  try {
    const { id } = req.params;
    const { plannerId } = req.body;
    const result = await weddingService.assignPlanner(id, plannerId, req.user?.id);
    res.json({ success: true, message: 'Planner assigned successfully', data: result });
  } catch (err) {
    next(err);
  }
}

async function choosePlanner(req, res, next) {
  try {
    const { id } = req.params;
    const { plannerId } = req.body;
    const result = await weddingService.choosePlanner(id, plannerId, req.user?.id);
    res.json({ success: true, message: 'Planner chosen successfully', data: result });
  } catch (err) {
    next(err);
  }
}

async function getCompletedWeddings(req, res, next) {
  try {
    const weddings = await prisma.wedding.findMany({
      where: { status: 'COMPLETED' },
      orderBy: { weddingDate: 'desc' },
      take: 6,
      include: {
        couple: true,
        venue: { select: { venueName: true, location: true } },
      },
    });
    res.json({
      success: true,
      data: weddings.map((w) => ({
        id: w.id,
        title: w.title,
        weddingDate: w.weddingDate,
        theme: w.theme,
        venue: w.venue,
        couple: w.couple,
      })),
    });
  } catch (err) {
    next(err);
  }
}
