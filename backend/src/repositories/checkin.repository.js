const pool = require('../db');

async function findByMatch(matchId) {
  const [rows] = await pool.execute(
    `SELECT ci.*, t.name AS team_name
     FROM check_ins ci
     JOIN teams t ON t.id = ci.team_id
     WHERE ci.match_id = ?`,
    [matchId]
  );
  return rows;
}

async function findByMatchAndTeam(matchId, teamId) {
  const [rows] = await pool.execute(
    'SELECT * FROM check_ins WHERE match_id = ? AND team_id = ?',
    [matchId, teamId]
  );
  return rows[0] || null;
}

async function create(matchId, teamId) {
  console.log("try to check in1");
  const [result] = await pool.execute(
    'INSERT INTO check_ins (match_id, team_id) VALUES (?, ?)',
    [matchId, teamId]
  );
  return result.insertId;
}

module.exports = { findByMatch, findByMatchAndTeam, create };
