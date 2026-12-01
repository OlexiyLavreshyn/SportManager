const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

let organizerToken;
let organizerId;
let userToken;
let userId;
let teamId;
let tournamentId;

beforeAll(async () => {
  await pool.execute("DELETE FROM users WHERE email IN ('tourn_org@example.com','tourn_user@example.com')");

  const orgRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Tourn Organizer', email: 'tourn_org@example.com', password: 'password123' });

  // Manually set role to ORGANIZER
  organizerId = orgRes.body.data.user.id;
  await pool.execute("UPDATE users SET role = 'ORGANIZER' WHERE id = ?", [organizerId]);

  // Re-login to get ORGANIZER token
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'tourn_org@example.com', password: 'password123' });
  organizerToken = loginRes.body.data.token;

  const userRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Tourn User', email: 'tourn_user@example.com', password: 'password123' });
  userToken = userRes.body.data.token;
  userId = userRes.body.data.user.id;

  const teamRes = await request(app)
    .post('/api/teams')
    .set('Authorization', `Bearer ${userToken}`)
    .send({ name: 'Test Registration Team' });
  teamId = teamRes.body.data.id;
});

afterAll(async () => {
  if (tournamentId) {
    await pool.execute('DELETE FROM tournament_registrations WHERE tournament_id = ?', [tournamentId]);
    await pool.execute("UPDATE matches SET next_match_id = NULL WHERE tournament_id = ?", [tournamentId]);
    await pool.execute("DELETE FROM match_results WHERE match_id IN (SELECT id FROM matches WHERE tournament_id = ?)", [tournamentId]);
    await pool.execute("DELETE FROM check_ins WHERE match_id IN (SELECT id FROM matches WHERE tournament_id = ?)", [tournamentId]);
    await pool.execute('DELETE FROM matches WHERE tournament_id = ?', [tournamentId]);
    await pool.execute('DELETE FROM tournaments WHERE id = ?', [tournamentId]);
  }
  if (teamId) await pool.execute('DELETE FROM teams WHERE id = ?', [teamId]);
  await pool.execute("DELETE FROM users WHERE email IN ('tourn_org@example.com','tourn_user@example.com')");
  await pool.end();
});

describe('POST /api/tournaments', () => {
  it('organizer can create tournament', async () => {
    const res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'Test Open',
        sport: 'Soccer',
        format: 'SINGLE_ELIMINATION',
        max_teams: 8,
        start_date: '2026-11-01',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    tournamentId = res.body.data.id;
  });

  it('USER cannot create tournament', async () => {
    const res = await request(app)
      .post('/api/tournaments')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Forbidden', format: 'SINGLE_ELIMINATION', max_teams: 4 });
    expect(res.status).toBe(403);
  });
});

describe('GET /api/tournaments', () => {
  it('returns list of tournaments', async () => {
    const res = await request(app).get('/api/tournaments');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('POST /api/tournaments/:id/register', () => {
  it('user can register team when status is REGISTRATION_OPEN', async () => {
    // First set status to REGISTRATION_OPEN
    await pool.execute("UPDATE tournaments SET status = 'REGISTRATION_OPEN' WHERE id = ?", [tournamentId]);

    const res = await request(app)
      .post(`/api/tournaments/${tournamentId}/register`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ team_id: teamId });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('rejects duplicate registration', async () => {
    const res = await request(app)
      .post(`/api/tournaments/${tournamentId}/register`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ team_id: teamId });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/tournaments/:id/close-registration', () => {
  it('organizer can close registration', async () => {
    const res = await request(app)
      .post(`/api/tournaments/${tournamentId}/close-registration`)
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('REGISTRATION_CLOSED');
  });
});

describe('GET /api/tournaments/:id', () => {
  it('returns tournament with registration count', async () => {
    const res = await request(app).get(`/api/tournaments/${tournamentId}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('registration_count');
  });
});
