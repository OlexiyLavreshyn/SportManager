const { body } = require('express-validator');

const createRules = [
  body('name').trim().notEmpty().withMessage('Tournament name is required'),
  body('format').equals('SINGLE_ELIMINATION').withMessage('format must be SINGLE_ELIMINATION'),
  body('max_teams').isInt({ min: 2 }).withMessage('max_teams must be an integer >= 2'),
  body('start_date').optional({ nullable: true }).isISO8601().withMessage('start_date must be a valid date'),
];

const updateRules = [
  body('name').optional().trim().notEmpty().withMessage('Tournament name cannot be empty'),
  body('format').optional().equals('SINGLE_ELIMINATION').withMessage('format must be SINGLE_ELIMINATION'),
  body('max_teams').optional().isInt({ min: 2 }).withMessage('max_teams must be an integer >= 2'),
  body('start_date').optional({ nullable: true }).isISO8601().withMessage('start_date must be a valid date'),
];

const resultRules = [
  body('team1_score').isInt({ min: 0 }).withMessage('team1_score must be a non-negative integer'),
  body('team2_score').isInt({ min: 0 }).withMessage('team2_score must be a non-negative integer'),
];

module.exports = { createRules, updateRules, resultRules };
