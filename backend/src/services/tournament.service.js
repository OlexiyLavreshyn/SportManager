const tournamentRepo = require('../repositories/tournament.repository');
const teamRepo = require('../repositories/team.repository');
const bracketService = require('./bracket.service');
const { createError } = require('../middleware/error.middleware');

const VALID_TRANSITIONS = {
  REGISTRATION_OPEN: ['REGISTRATION_CLOSED', 'CANCELLED'],
  REGISTRATION_CLOSED: ['BRACKET_GENERATED', 'CANCELLED'],
  BRACKET_GENERATED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
};

async function getAll() {
  return tournamentRepo.findAll();
}

async function getById(id) {
  const t = await tournamentRepo.findById(id);
  if (!t) throw createError(404, 'Tournament not found');
  return t;
}

async function create(fields, userId) {
  return tournamentRepo.create({ ...fields, createdBy: userId });
}

async function update(id, fields, userId) {
  const t = await tournamentRepo.findById(id);
  if (!t) throw createError(404, 'Tournament not found');
  if (t.created_by !== userId) throw createError(403, 'Not tournament organizer');
  return tournamentRepo.update(id, fields);
}

async function remove(id, userId) {
  const t = await tournamentRepo.findById(id);
  if (!t) throw createError(404, 'Tournament not found');
  if (t.created_by !== userId) throw createError(403, 'Not tournament organizer');
  await tournamentRepo.remove(id);
}

async function registerTeam(tournamentId, teamId, userId) {
  const t = await tournamentRepo.findById(tournamentId);
  if (!t) throw createError(404, 'Tournament not found');
  if (t.status !== 'REGISTRATION_OPEN') throw createError(400, 'Registration is not open');

  const team = await teamRepo.findById(teamId);
  if (!team) throw createError(404, 'Team not found');
  if (team.owner_id !== userId) throw createError(403, 'Not the team owner');

  const existing = await tournamentRepo.findRegistration(tournamentId, teamId);
  if (existing) throw createError(409, 'Team already registered');

  const registeredTeams = await tournamentRepo.findRegisteredTeams(tournamentId);
  if (registeredTeams.length >= t.max_teams) throw createError(400, 'Tournament is full');

  await tournamentRepo.registerTeam(tournamentId, teamId);
  return tournamentRepo.findById(tournamentId);
}

async function closeRegistration(tournamentId, userId) {
  const t = await tournamentRepo.findById(tournamentId);
  if (!t) throw createError(404, 'Tournament not found');
  if (t.created_by !== userId) throw createError(403, 'Not tournament organizer');
  if (t.status !== 'REGISTRATION_OPEN') throw createError(400, 'Tournament is not in REGISTRATION_OPEN status');
  return tournamentRepo.update(tournamentId, { status: 'REGISTRATION_CLOSED' });
}

async function generateBracket(tournamentId, userId) {
  const t = await tournamentRepo.findById(tournamentId);
  if (!t) throw createError(404, 'Tournament not found');
  if (t.created_by !== userId) throw createError(403, 'Not tournament organizer');
  if (t.status !== 'REGISTRATION_CLOSED') throw createError(400, 'Tournament must be in REGISTRATION_CLOSED status');

  const teams = await tournamentRepo.findRegisteredTeams(tournamentId);
  if (teams.length < 2) throw createError(400, 'Need at least 2 teams to generate bracket');

  await bracketService.generate(tournamentId, teams);
  return tournamentRepo.update(tournamentId, { status: 'IN_PROGRESS' });
}

async function getBracket(tournamentId) {
  const t = await tournamentRepo.findById(tournamentId);
  if (!t) throw createError(404, 'Tournament not found');

  const matchRepo = require('../repositories/match.repository');
  const matches = await matchRepo.findByTournamentId(tournamentId);

  // Group by round
  const rounds = {};
  for (const m of matches) {
    if (!rounds[m.round]) rounds[m.round] = [];
    rounds[m.round].push(m);
  }
  return { tournament: t, rounds };
}

async function getMatches(tournamentId) {
  const t = await tournamentRepo.findById(tournamentId);
  if (!t) throw createError(404, 'Tournament not found');
  const matchRepo = require('../repositories/match.repository');
  return matchRepo.findByTournamentId(tournamentId);
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  registerTeam,
  closeRegistration,
  generateBracket,
  getBracket,
  getMatches,
};
