const router = require('express').Router();
const controller = require('../controllers/match.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { resultRules } = require('../validators/tournament.validator');

router.get('/:id', controller.getById);
router.post('/:id/result', authenticate, requireRole('ORGANIZER'), resultRules, controller.submitResult);
router.patch('/:id/result', authenticate, requireRole('ORGANIZER'), resultRules, controller.updateResult);
router.post('/:id/checkin', authenticate, controller.checkIn);
router.get('/:id/check-ins', controller.getCheckIns);

module.exports = router;
