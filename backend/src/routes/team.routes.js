const router = require('express').Router();
const controller = require('../controllers/team.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { createRules, updateRules } = require('../validators/team.validator');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authenticate, createRules, controller.create);
router.patch('/:id', authenticate, updateRules, controller.update);
router.delete('/:id', authenticate, controller.remove);

module.exports = router;
