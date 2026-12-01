const pool = require('../db');

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT t.*,
       u.name AS organizer_name,
       COUNT(tr.id) AS registration_count
     FROM tournaments t
     JOIN users u ON u.id = t.created_by
     LEFT JOIN tournament_registrations tr ON tr.tournament_id = t.id AND tr.status = 'CONFIRMED'
     GROUP BY t.id
     ORDER BY t.created_at DESC`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT
       t.*,
       u.name AS organizer_name,
       COUNT(tr.id) AS registration_count
     FROM tournaments t
     JOIN users u ON u.id = t.created_by
     LEFT JOIN tournament_registrations tr
       ON tr.tournament_id = t.id
       AND tr.status = 'CONFIRMED'
     WHERE t.id = ?
     GROUP BY t.id`,
    [id]
  );

  if (!rows[0]) return null;

  const [registrations] = await pool.execute(
    `SELECT
       tr.id,
       tr.team_id,
       tr.status,
       tr.registered_at,
       teams.name AS team_name
     FROM tournament_registrations tr
     JOIN teams
       ON teams.id = tr.team_id
     WHERE tr.tournament_id = ?
       AND tr.status = 'CONFIRMED'
     ORDER BY tr.registered_at ASC`,
    [id]
  );

  return {
    ...rows[0],
    registrations,
  };
}

async function create({ name, description, sport, format, maxTeams, startDate, createdBy }) {
  const [result] = await pool.execute(
    `INSERT INTO tournaments (name, description, sport, format, max_teams, start_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, description || null, sport || null, format, maxTeams, startDate || null, createdBy]
  );
  return findById(result.insertId);
}

async function update(id, fields, conn) {
  const db = conn || pool;

  const allowed = [
    'name',
    'description',
    'sport',
    'format',
    'max_teams',
    'start_date',
    'status',
  ];

  const setClauses = [];
  const values = [];

  const columnMap = {
    name: 'name',
    description: 'description',
    sport: 'sport',
    format: 'format',
    maxTeams: 'max_teams',
    startDate: 'start_date',
    status: 'status',
  };

  for (const [key, col] of Object.entries(columnMap)) {
    if (fields[key] !== undefined) {
      setClauses.push(`${col} = ?`);
      values.push(fields[key]);
    }
  }

  if (setClauses.length === 0) {
    return findById(id);
  }

  values.push(id);

  await db.execute(
    `UPDATE tournaments SET ${setClauses.join(', ')} WHERE id = ?`,
    values
  );

  return findById(id);
}

async function remove(id) {
  await pool.execute('DELETE FROM tournaments WHERE id = ?', [id]);
}

async function findRegisteredTeams(tournamentId) {
  const [rows] = await pool.execute(
    `SELECT tm.*, tr.status AS reg_status, tr.registered_at
     FROM tournament_registrations tr
     JOIN teams tm ON tm.id = tr.team_id
     WHERE tr.tournament_id = ? AND tr.status = 'CONFIRMED'`,
    [tournamentId]
  );
  return rows;
}

async function findRegistration(tournamentId, teamId) {
  const [rows] = await pool.execute(
    'SELECT * FROM tournament_registrations WHERE tournament_id = ? AND team_id = ?',
    [tournamentId, teamId]
  );
  return rows[0] || null;
}

async function registerTeam(tournamentId, teamId) {
  const [result] = await pool.execute(
    `INSERT INTO tournament_registrations (tournament_id, team_id, status)
     VALUES (?, ?, 'CONFIRMED')`,
    [tournamentId, teamId]
  );
  return result.insertId;
}

async function areAllMatchesCompleted(tournamentId, conn) {
  const db = conn || pool;

  const [rows] = await db.execute(
    `SELECT
       COUNT(*) AS total_matches,
       SUM(status = 'COMPLETED') AS completed_matches
     FROM matches
     WHERE tournament_id = ?`,
    [tournamentId]
  );

  const { total_matches, completed_matches } = rows[0];

  return (
    Number(total_matches) > 0 &&
    Number(total_matches) === Number(completed_matches)
  );
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  findRegisteredTeams,
  findRegistration,
  registerTeam,
  areAllMatchesCompleted,
};
