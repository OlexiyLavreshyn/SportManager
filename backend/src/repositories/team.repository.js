const pool = require('../db');

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT t.*, u.name AS owner_name FROM teams t
     JOIN users u ON u.id = t.owner_id
     ORDER BY t.created_at DESC`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT t.*, u.name AS owner_name FROM teams t
     JOIN users u ON u.id = t.owner_id
     WHERE t.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function create({ name, ownerId }) {
  const [result] = await pool.execute(
    'INSERT INTO teams (name, owner_id) VALUES (?, ?)',
    [name, ownerId]
  );
  return findById(result.insertId);
}

async function update(id, { name }) {
  await pool.execute(
    'UPDATE teams SET name = ? WHERE id = ?',
    [name, id]
  );
  return findById(id);
}

async function remove(id) {
  await pool.execute('DELETE FROM teams WHERE id = ?', [id]);
}

module.exports = { findAll, findById, create, update, remove };
