const pool = require('../db');
const matchRepo = require('../repositories/match.repository');
const tournamentRepo = require('../repositories/tournament.repository');
const { createError } = require('../middleware/error.middleware');

async function getById(id) {
  const match = await matchRepo.findById(id);
  if (!match) throw createError(404, 'Match not found');
  return match;
}

async function submitResult(matchId, { team1Score, team2Score }, userId) {
  const match = await matchRepo.findById(matchId);
  if (!match) throw createError(404, 'Match not found');

  // Verify the user is the organizer of this tournament
  await verifyOrganizer(match.tournament_id, userId);

  if (match.status === 'BYE') {
    throw createError(400, 'Cannot set result for a BYE match');
  }

  if (!match.team1_id || !match.team2_id) {
    throw createError(400, 'Match does not have two teams yet');
  }

  const existing = await matchRepo.getResult(matchId);
  if (existing) {
    throw createError(409, 'Result already exists, use PATCH to update');
  }

  const winnerId = determineWinner(match, team1Score, team2Score);

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Save result
    await matchRepo.upsertResult(
      conn,
      matchId,
      team1Score,
      team2Score,
      winnerId
    );

    // Mark match as completed
    await matchRepo.setWinner(
      conn,
      matchId,
      winnerId,
      'COMPLETED'
    );

    // Advance winner to next match
    if (match.next_match_id) {
      await matchRepo.advanceWinner(
        conn,
        match.next_match_id,
        match.next_match_slot,
        winnerId
      );
    }

    // Check tournament status
    const allMatchesCompleted =
      await tournamentRepo.areAllMatchesCompleted(
        match.tournament_id,
        conn
      );

    await tournamentRepo.update(
      match.tournament_id,
      {
        status: allMatchesCompleted
          ? 'COMPLETED'
          : 'IN_PROGRESS',
      },
      conn
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return matchRepo.findById(matchId);
}


async function updateResult(matchId, { team1Score, team2Score }, userId) {
  const match = await matchRepo.findById(matchId);
  if (!match) throw createError(404, 'Match not found');

  await verifyOrganizer(match.tournament_id, userId);

  if (match.status === 'BYE') {
    throw createError(400, 'Cannot update result for a BYE match');
  }

  const existing = await matchRepo.getResult(matchId);

  if (!existing) {
    throw createError(404, 'No result to update, use POST to create');
  }

  const newWinnerId = determineWinner(
    match,
    team1Score,
    team2Score
  );

  const oldWinnerId = existing.winner_team_id;
  const winnerChanged = newWinnerId !== oldWinnerId;

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Update result
    await matchRepo.upsertResult(
      conn,
      matchId,
      team1Score,
      team2Score,
      newWinnerId
    );

    // Keep match completed
    await matchRepo.setWinner(
      conn,
      matchId,
      newWinnerId,
      'COMPLETED'
    );

    if (winnerChanged && match.next_match_id) {
      // Clear old winner from next match
      // and invalidate downstream results
      await invalidateDownstream(
        conn,
        match.next_match_id,
        match.next_match_slot,
        oldWinnerId
      );

      // Put new winner into next match
      await matchRepo.advanceWinner(
        conn,
        match.next_match_id,
        match.next_match_slot,
        newWinnerId
      );
    }

    // Check whether all tournament matches are completed
    const allMatchesCompleted =
      await tournamentRepo.areAllMatchesCompleted(
        match.tournament_id,
        conn
      );

    await tournamentRepo.update(
      match.tournament_id,
      {
        status: allMatchesCompleted
          ? 'COMPLETED'
          : 'IN_PROGRESS',
      },
      conn
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return matchRepo.findById(matchId);
}



/**
 * Recursively clear a team from a match slot and invalidate all downstream results.
 */
async function invalidateDownstream(conn, matchId, slot, teamId) {
  // Fetch the match via direct query (using conn)
  const [rows] = await conn.execute(
    `SELECT m.*, mr.winner_team_id AS result_winner_id
     FROM matches m
     LEFT JOIN match_results mr ON mr.match_id = m.id
     WHERE m.id = ?`,
    [matchId]
  );
  const match = rows[0];
  if (!match) return;

  // Clear the slot
  await matchRepo.clearSlot(conn, matchId, slot);

  // Delete this match's result
  await matchRepo.deleteResult(conn, matchId);

  // If there was a winner advancing further, continue downstream
  if (match.result_winner_id && match.next_match_id) {
    await invalidateDownstream(conn, match.next_match_id, match.next_match_slot, match.result_winner_id);
  }
}

function determineWinner(match, team1Score, team2Score) {
  if (team1Score > team2Score) return match.team1_id;
  if (team2Score > team1Score) return match.team2_id;
  // Tie-breaker: team1 wins (organizer can re-submit)
  return match.team1_id;
}

async function verifyOrganizer(tournamentId, userId) {
  const [rows] = await pool.execute(
    'SELECT created_by FROM tournaments WHERE id = ?',
    [tournamentId]
  );
  if (!rows[0]) throw createError(404, 'Tournament not found');
  if (rows[0].created_by !== userId) throw createError(403, 'Not the tournament organizer');
}

module.exports = { getById, submitResult, updateResult };
