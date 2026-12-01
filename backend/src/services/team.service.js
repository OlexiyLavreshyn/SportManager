const teamRepo = require('../repositories/team.repository');
const { createError } = require('../middleware/error.middleware');

async function getAll() {
  return teamRepo.findAll();
}

async function getById(id) {
  const team = await teamRepo.findById(id);
  if (!team) throw createError(404, 'Team not found');
  return team;
}

async function create({ name }, userId) {
  return teamRepo.create({ name, ownerId: userId });
}

async function update(id, fields, userId) {
  const team = await teamRepo.findById(id);
  if (!team) throw createError(404, 'Team not found');
  if (team.owner_id !== userId) throw createError(403, 'Not the team owner');
  return teamRepo.update(id, fields);
}

async function remove(id, userId) {
  const team = await teamRepo.findById(id);
  if (!team) throw createError(404, 'Team not found');
  if (team.owner_id !== userId) throw createError(403, 'Not the team owner');
  await teamRepo.remove(id);
}

module.exports = { getAll, getById, create, update, remove };
