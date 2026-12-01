const { nextPowerOf2 } = require('../src/services/bracket.service');
const pool = require('../src/db');
const request = require('supertest');
const app = require('../src/app');

describe('nextPowerOf2', () => {
  it('returns 1 for n=1', () => expect(nextPowerOf2(1)).toBe(1));
  it('returns 2 for n=2', () => expect(nextPowerOf2(2)).toBe(2));
  it('returns 4 for n=3', () => expect(nextPowerOf2(3)).toBe(4));
  it('returns 4 for n=4', () => expect(nextPowerOf2(4)).toBe(4));
  it('returns 8 for n=5', () => expect(nextPowerOf2(5)).toBe(8));
  it('returns 8 for n=8', () => expect(nextPowerOf2(8)).toBe(8));
  it('returns 16 for n=9', () => expect(nextPowerOf2(9)).toBe(16));
});

let organizerToken;
let organizerId;
let teamIds = [];
let tournamentId;

beforeAll(async () => {
  await pool.execute("DELETE FROM users WHERE email = 'bracket_org@example.com'");

  const orgRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Bracket Org', email: 'bracket_org@example.com', password: 'password123' });
  organizerId = orgRes.body.data.user.id;
  await pool.execute("UPDATE users SET role = 'ORGANIZER' WHERE id = ?", [organizerId]);

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'bracket_org@example.com', password: 'password123' });
  organizerToken = loginRes.body.data.token;
});

afterAll(async () => {
  if (tournamentId) {
    await pool.execute("UPDATE matches SET next_match_id = NULL WHERE tournament_id = ?", [tournamentId]);
    await pool.execute("DELETE FROM match_results WHERE match_id IN (SELECT id FROM matches WHERE tournament_id = ?)", [tournamentId]);
    await pool.execute("DELETE FROM check_ins WHERE match_id IN (SELECT id FROM matches WHERE tournament_id = ?)", [tournamentId]);
    await pool.execute("DELETE FROM tournament_registrations WHERE tournament_id = ?", [tournamentId]);
    await pool.execute("DELETE FROM matches WHERE tournament_id = ?", [tournamentId]);
    await pool.execute("DELETE FROM tournaments WHERE id = ?", [tournamentId]);
  }
  for (const tid of teamIds) {
    await pool.execute("DELETE FROM teams WHERE id = ?", [tid]);
  }
  await pool.execute("DELETE FROM users WHERE email = 'bracket_org@example.com'");
  await pool.end();
});

describe('Bracket generation with 3 teams (1 bye)', () => {
  it('sets up a tournament with 3 teams and generates bracket', async () => {
    // Create tournament
    const tRes = await request(app)
      .post('/api/tournaments')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ name: 'Bracket Test', format: 'SINGLE_ELIMINATION', max_teams: 4 });
    expect(tRes.status).toBe(201);
    tournamentId = tRes.body.data.id;

    // Set REGISTRATION_OPEN
    await pool.execute("UPDATE tournaments SET status = 'REGISTRATION_OPEN' WHERE id = ?", [tournamentId]);

    // Create 3 teams owned by organizer and register
    for (let i = 1; i <= 3; i++) {
      const teamRes = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ name: `BracketTeam${i}` });
      const tid = teamRes.body.data.id;
      teamIds.push(tid);

      const regRes = await request(app)
        .post(`/api/tournaments/${tournamentId}/register`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ team_id: tid });
      expect(regRes.status).toBe(201);
    }

    // Close registration
    const closeRes = await request(app)
      .post(`/api/tournaments/${tournamentId}/close-registration`)
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(closeRes.status).toBe(200);

    // Generate bracket
    const bracketRes = await request(app)
      .post(`/api/tournaments/${tournamentId}/generate-bracket`)
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(bracketRes.status).toBe(200);
    expect(bracketRes.body.data.status).toBe('BRACKET_GENERATED');
  });

  it('GET bracket returns rounds with matches', async () => {
    const res = await request(app).get(`/api/tournaments/${tournamentId}/bracket`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const rounds = res.body.data.rounds;
    // 3 teams → bracketSize=4 → 2 rounds, 2 matches in round 1, 1 in round 2
    expect(rounds['1']).toHaveLength(2);
    expect(rounds['2']).toHaveLength(1);

    // One match in round 1 should be a BYE
    const round1 = rounds['1'];
    const byeMatch = round1.find(m => m.status === 'BYE');
    expect(byeMatch).toBeDefined();
    expect(byeMatch.team2_id).toBeNull();
    expect(byeMatch.winner_team_id).not.toBeNull();
  });
});
