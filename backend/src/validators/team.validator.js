const { body } = require('express-validator');

const createRules = [
  body('name').trim().notEmpty().withMessage('Team name is required'),
];

const updateRules = [
  body('name').trim().notEmpty().withMessage('Team name is required'),
];

module.exports = { createRules, updateRules };
