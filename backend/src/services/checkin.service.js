const checkinRepo = require('../repositories/checkin.repository');
const matchRepo = require('../repositories/match.repository');
const teamRepo = require('../repositories/team.repository');
const { createError } = require('../middleware/error.middleware');

async function checkIn(matchId, teamId, userId) {
  const match = await matchRepo.findById(matchId);
  if (!match) throw createError(404, 'Match not found');

  const team = await teamRepo.findById(teamId);
  if (!team) throw createError(404, 'Team not found');
  if (team.owner_id !== userId) throw createError(403, 'Not the team owner');

  // Verify the team is actually in this match
  if (match.team1_id !== teamId && match.team2_id !== teamId) {
    throw createError(400, 'Team is not participating in this match');
  }

  const existing = await checkinRepo.findByMatchAndTeam(matchId, teamId);
  if (existing) throw createError(409, 'Team already checked in');

  await checkinRepo.create(matchId, teamId);
  return checkinRepo.findByMatch(matchId);
}

async function getCheckIns(matchId) {
  const match = await matchRepo.findById(matchId);
  if (!match) throw createError(404, 'Match not found');
  return checkinRepo.findByMatch(matchId);
}

module.exports = { checkIn, getCheckIns };
