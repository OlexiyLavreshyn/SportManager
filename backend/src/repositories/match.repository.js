const pool = require('../db');

async function findById(id, conn) {
  const db = conn || pool;
  const [rows] = await db.execute(
    `SELECT m.*,
       t1.name AS team1_name, t2.name AS team2_name, tw.name AS winner_name,
       mr.team1_score, mr.team2_score, mr.winner_team_id AS result_winner_id
     FROM matches m
     LEFT JOIN teams t1 ON t1.id = m.team1_id
     LEFT JOIN teams t2 ON t2.id = m.team2_id
     LEFT JOIN teams tw ON tw.id = m.winner_team_id
     LEFT JOIN match_results mr ON mr.match_id = m.id
     WHERE m.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function findByTournamentId(tournamentId) {
  const [rows] = await pool.execute(
    `SELECT m.*,
       t1.name AS team1_name, t2.name AS team2_name, tw.name AS winner_name,
       mr.team1_score, mr.team2_score
     FROM matches m
     LEFT JOIN teams t1 ON t1.id = m.team1_id
     LEFT JOIN teams t2 ON t2.id = m.team2_id
     LEFT JOIN teams tw ON tw.id = m.winner_team_id
     LEFT JOIN match_results mr ON mr.match_id = m.id
     WHERE m.tournament_id = ?
     ORDER BY m.round ASC, m.match_number ASC`,
    [tournamentId]
  );
  return rows;
}

async function insertMatch(conn, { tournamentId, round, matchNumber, team1Id, team2Id, status }) {
  const [result] = await conn.execute(
    `INSERT INTO matches (tournament_id, round, match_number, team1_id, team2_id, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [tournamentId, round, matchNumber, team1Id || null, team2Id || null, status]
  );
  return result.insertId;
}

async function setNextMatch(conn, matchId, nextMatchId, nextMatchSlot) {
  await conn.execute(
    'UPDATE matches SET next_match_id = ?, next_match_slot = ? WHERE id = ?',
    [nextMatchId, nextMatchSlot, matchId]
  );
}

async function setWinner(conn, matchId, winnerTeamId, status) {
  await conn.execute(
    'UPDATE matches SET winner_team_id = ?, status = ? WHERE id = ?',
    [winnerTeamId, status, matchId]
  );
}

async function advanceWinner(conn, nextMatchId, slot, teamId) {
  const col = slot === 1 ? 'team1_id' : 'team2_id';
  await conn.execute(
    `UPDATE matches SET ${col} = ? WHERE id = ?`,
    [teamId, nextMatchId]
  );
}

async function clearSlot(conn, matchId, slot) {
  const col = slot === 1 ? 'team1_id' : 'team2_id';
  await conn.execute(
    `UPDATE matches SET ${col} = NULL, winner_team_id = NULL, status = 'PENDING' WHERE id = ?`,
    [matchId]
  );
}

async function resetMatch(conn, matchId) {
  await conn.execute(
    `UPDATE matches SET team1_id = NULL, team2_id = NULL, winner_team_id = NULL, status = 'PENDING' WHERE id = ?`,
    [matchId]
  );
}

async function upsertResult(conn, matchId, team1Score, team2Score, winnerTeamId) {
  await conn.execute(
    `INSERT INTO match_results (match_id, team1_score, team2_score, winner_team_id)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE team1_score = VALUES(team1_score), team2_score = VALUES(team2_score), winner_team_id = VALUES(winner_team_id)`,
    [matchId, team1Score, team2Score, winnerTeamId]
  );
}

async function deleteResult(conn, matchId) {
  await conn.execute('DELETE FROM match_results WHERE match_id = ?', [matchId]);
}

async function getResult(matchId) {
  const [rows] = await pool.execute(
    'SELECT * FROM match_results WHERE match_id = ?',
    [matchId]
  );
  return rows[0] || null;
}

async function deleteMatchesByTournament(conn, tournamentId) {
  // Delete results first due to FK constraints
  await conn.execute(
    `DELETE mr FROM match_results mr
     JOIN matches m ON m.id = mr.match_id
     WHERE m.tournament_id = ?`,
    [tournamentId]
  );
  await conn.execute(
    `DELETE ci FROM check_ins ci
     JOIN matches m ON m.id = ci.match_id
     WHERE m.tournament_id = ?`,
    [tournamentId]
  );
  // Clear self-referential FKs before deleting
  await conn.execute(
    'UPDATE matches SET next_match_id = NULL WHERE tournament_id = ?',
    [tournamentId]
  );
  await conn.execute('DELETE FROM matches WHERE tournament_id = ?', [tournamentId]);
}

module.exports = {
  findById,
  findByTournamentId,
  insertMatch,
  setNextMatch,
  setWinner,
  advanceWinner,
  clearSlot,
  resetMatch,
  upsertResult,
  deleteResult,
  getResult,
  deleteMatchesByTournament,
};
