const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

async function list() {
  return prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
}

async function getByKey(key) {
  const setting = await prisma.systemSetting.findUnique({ where: { key } });
  if (!setting) throw new ApiError(404, 'Setting not found');
  return setting;
}

async function upsert(data) {
  const { key, label, value } = data;
  if (!key) throw new ApiError(400, 'key is required');
  return prisma.systemSetting.upsert({
    where: { key },
    update: { label: label ?? undefined, value: value ?? null },
    create: { key, label: label ?? null, value: value ?? null },
  });
}

async function patch(key, data) {
  await getByKey(key);
  return prisma.systemSetting.update({
    where: { key },
    data: {
      ...(data.label !== undefined ? { label: data.label } : {}),
      ...(data.value !== undefined ? { value: data.value } : {}),
    },
  });
}

async function remove(key) {
  await getByKey(key);
  await prisma.systemSetting.delete({ where: { key } });
  return { key };
}

module.exports = { list, getByKey, upsert, patch, remove };
