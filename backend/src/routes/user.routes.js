const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const userRepo = require('../repositories/user.repository');

router.get('/me/teams', authenticate, async (req, res, next) => {
  try {
    const data = await userRepo.findTeamsByUserId(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/me/tournaments', authenticate, async (req, res, next) => {
  try {
    const data = await userRepo.findTournamentsByUserId(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/me/organized-tournaments', authenticate, requireRole('ORGANIZER'), async (req, res, next) => {
  try {
    const data = await userRepo.findOrganizedTournamentsByUserId(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/me/matches', authenticate, async (req, res, next) => {
  try {
    const data = await userRepo.findMatchesByUserId(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
