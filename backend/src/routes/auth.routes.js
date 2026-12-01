const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { registerRules, loginRules } = require('../validators/auth.validator');

router.post('/register', registerRules, controller.register);
router.post('/login', loginRules, controller.login);
router.get('/me', authenticate, controller.me);

module.exports = router;
