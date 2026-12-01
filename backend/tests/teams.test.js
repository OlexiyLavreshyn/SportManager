const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

let userToken;
let userId;
let teamId;

beforeAll(async () => {
  // Clean up
  await pool.execute("DELETE FROM users WHERE email = 'teamtest@example.com'");

  // Register user
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Team Tester', email: 'teamtest@example.com', password: 'password123' });
  userToken = res.body.data.token;
  userId = res.body.data.user.id;
});

afterAll(async () => {
  // Cleanup teams and user
  if (teamId) await pool.execute('DELETE FROM teams WHERE id = ?', [teamId]);
  await pool.execute("DELETE FROM users WHERE email = 'teamtest@example.com'");
  await pool.end();
});

describe('GET /api/teams', () => {
  it('returns list of teams', async () => {
    const res = await request(app).get('/api/teams');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('POST /api/teams', () => {
  it('creates a team when authenticated', async () => {
    const res = await request(app)
      .post('/api/teams')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Test Team Alpha' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Test Team Alpha');
    expect(res.body.data.owner_id).toBe(userId);
    teamId = res.body.data.id;
  });

  it('rejects unauthenticated request', async () => {
    const res = await request(app)
      .post('/api/teams')
      .send({ name: 'Sneaky Team' });
    expect(res.status).toBe(401);
  });

  it('rejects missing name', async () => {
    const res = await request(app)
      .post('/api/teams')
      .set('Authorization', `Bearer ${userToken}`)
      .send({});
    expect(res.status).toBe(422);
  });
});

describe('GET /api/teams/:id', () => {
  it('returns a team by id', async () => {
    const res = await request(app).get(`/api/teams/${teamId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(teamId);
  });

  it('returns 404 for non-existent team', async () => {
    const res = await request(app).get('/api/teams/999999');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/teams/:id', () => {
  it('updates team name as owner', async () => {
    const res = await request(app)
      .patch(`/api/teams/${teamId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Renamed Team' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Renamed Team');
  });

  it('rejects non-owner update', async () => {
    // Register another user
    const r2 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other_team@example.com', password: 'password123' });
    const otherToken = r2.body.data.token;

    const res = await request(app)
      .patch(`/api/teams/${teamId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ name: 'Hijacked Team' });
    expect(res.status).toBe(403);

    await pool.execute("DELETE FROM users WHERE email = 'other_team@example.com'");
  });
});

describe('DELETE /api/teams/:id', () => {
  it('deletes team as owner', async () => {
    const res = await request(app)
      .delete(`/api/teams/${teamId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    teamId = null;
  });
});
