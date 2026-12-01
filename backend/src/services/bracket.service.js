const pool = require('../db');
const matchRepo = require('../repositories/match.repository');

/**
 * Generate a single-elimination bracket for a tournament.
 * @param {number} tournamentId
 * @param {Array} teams - confirmed registered teams
 */
async function generate(tournamentId, teams) {
  const n = teams.length;
  const bracketSize = nextPowerOf2(n);
  const byes = bracketSize - n;
  const totalRounds = Math.log2(bracketSize);
  const round1MatchCount = bracketSize / 2;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Delete any existing matches for this tournament
    await matchRepo.deleteMatchesByTournament(conn, tournamentId);

    // Shuffle teams for seeding (simple sequential for determinism in tests)
    const seeded = [...teams];

    // Create all match shells round by round, store ids
    const matchIds = {}; // matchIds[round][matchNumber] = id
    for (let round = 1; round <= totalRounds; round++) {
      matchIds[round] = {};
      const matchCount = bracketSize / Math.pow(2, round);
      for (let mn = 1; mn <= matchCount; mn++) {
        const id = await matchRepo.insertMatch(conn, {
          tournamentId,
          round,
          matchNumber: mn,
          team1Id: null,
          team2Id: null,
          status: 'PENDING',
        });
        matchIds[round][mn] = id;
      }
    }

    // Wire up next_match_id links
    for (let round = 1; round < totalRounds; round++) {
      const matchCount = bracketSize / Math.pow(2, round);
      for (let mn = 1; mn <= matchCount; mn++) {
        const nextMn = Math.ceil(mn / 2);
        const nextRound = round + 1;
        const slot = mn % 2 === 1 ? 1 : 2;
        await matchRepo.setNextMatch(conn, matchIds[round][mn], matchIds[nextRound][nextMn], slot);
      }
    }

    // Populate round 1 teams and handle BYEs
    // First `byes` matches get BYE (team2 = null, team1 = a team, auto-advance)
    for (let mn = 1; mn <= round1MatchCount; mn++) {
      const matchId = matchIds[1][mn];
      const team1Index = (mn - 1) * 2;
      const team2Index = (mn - 1) * 2 + 1;

      const team1 = seeded[team1Index] || null;
      const team2 = seeded[team2Index] || null;

      if (team1 && team2) {
        // Normal match
        await conn.execute(
          'UPDATE matches SET team1_id = ?, team2_id = ?, status = ? WHERE id = ?',
          [team1.id, team2.id, 'PENDING', matchId]
        );
      } else if (team1 && !team2) {
        // BYE: team1 auto-advances
        await conn.execute(
          'UPDATE matches SET team1_id = ?, team2_id = NULL, winner_team_id = ?, status = ? WHERE id = ?',
          [team1.id, team1.id, 'BYE', matchId]
        );
        // Advance team1 to next match
        const nextMn = Math.ceil(mn / 2);
        const slot = mn % 2 === 1 ? 1 : 2;
        if (matchIds[2]) {
          await matchRepo.advanceWinner(conn, matchIds[2][nextMn], slot, team1.id);
        }
      } else {
        // Both null — shouldn't happen if byes are computed correctly
        await conn.execute(
          'UPDATE matches SET status = ? WHERE id = ?',
          ['BYE', matchId]
        );
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

function nextPowerOf2(n) {
  if (n <= 1) return 1;
  return Math.pow(2, Math.ceil(Math.log2(n)));
}

module.exports = { generate, nextPowerOf2 };
