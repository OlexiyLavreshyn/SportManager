const pool = require('../db');

async function findByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function create({ name, email, passwordHash, role = 'USER' }) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, role]
  );
  return findById(result.insertId);
}

async function findTeamsByUserId(userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM teams WHERE owner_id = ?',
    [userId]
  );
  return rows;
}

async function findTournamentsByUserId(userId) {
  const [rows] = await pool.execute(
    `SELECT DISTINCT t.* FROM tournaments t
     JOIN tournament_registrations tr ON tr.tournament_id = t.id
     JOIN teams tm ON tm.id = tr.team_id
     WHERE tm.owner_id = ? AND tr.status = 'CONFIRMED'`,
    [userId]
  );
  return rows;
}

async function findOrganizedTournamentsByUserId(userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM tournaments WHERE created_by = ?',
    [userId]
  );
  return rows;
}

async function findMatchesByUserId(userId) {
  const [rows] = await pool.execute(
    `SELECT DISTINCT m.*,
       t1.name AS team1_name, t2.name AS team2_name, tw.name AS winner_name,
       mr.team1_score, mr.team2_score
     FROM matches m
     JOIN tournament_registrations tr ON tr.tournament_id = m.tournament_id AND tr.status = 'CONFIRMED'
     JOIN teams tm ON tm.id = tr.team_id AND tm.owner_id = ?
     LEFT JOIN teams t1 ON t1.id = m.team1_id
     LEFT JOIN teams t2 ON t2.id = m.team2_id
     LEFT JOIN teams tw ON tw.id = m.winner_team_id
     LEFT JOIN match_results mr ON mr.match_id = m.id
     WHERE (m.team1_id = tm.id OR m.team2_id = tm.id)`,
    [userId]
  );
  return rows;
}

module.exports = {
  findByEmail,
  findById,
  create,
  findTeamsByUserId,
  findTournamentsByUserId,
  findOrganizedTournamentsByUserId,
  findMatchesByUserId,
};
