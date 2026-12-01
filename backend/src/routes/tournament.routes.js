const router = require('express').Router();
const controller = require('../controllers/tournament.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { createRules, updateRules } = require('../validators/tournament.validator');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authenticate, requireRole('ORGANIZER'), createRules, controller.create);
router.patch('/:id', authenticate, requireRole('ORGANIZER'), updateRules, controller.update);
router.delete('/:id', authenticate, requireRole('ORGANIZER'), controller.remove);

router.post('/:id/register', authenticate, controller.registerTeam);
router.post('/:id/close-registration', authenticate, requireRole('ORGANIZER'), controller.closeRegistration);
router.post('/:id/generate-bracket', authenticate, requireRole('ORGANIZER'), controller.generateBracket);
router.get('/:id/bracket', controller.getBracket);
router.get('/:id/matches', controller.getMatches);

module.exports = router;
