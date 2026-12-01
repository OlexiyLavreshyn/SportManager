const { validationResult } = require('express-validator');
const tournamentService = require('../services/tournament.service');

async function getAll(req, res, next) {
  try {
    const data = await tournamentService.getAll();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const data = await tournamentService.getById(parseInt(req.params.id, 10));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: errors.array()[0].msg });
  }
  try {
    const { name, description, sport, format, max_teams, start_date } = req.body;
    const data = await tournamentService.create(
      { name, description, sport, format, maxTeams: max_teams, startDate: start_date },
      req.user.id
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  console.log("update tournamnet info1");
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: errors.array()[0].msg });
  }
  try {
    const { name, description, sport, format, max_teams, start_date, status } = req.body;
    const data = await tournamentService.update(
      parseInt(req.params.id, 10),
      { name, description, sport, format, maxTeams: max_teams, startDate: start_date, status },
      req.user.id
    );
    res.json({ success: true, data });
  } catch (err) {
    console.log("update tournamnet info error");
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await tournamentService.remove(parseInt(req.params.id, 10), req.user.id);
    res.json({ success: true, data: null });
  } catch (err) {
    next(err);
  }
}

async function registerTeam(req, res, next) {
  try {
    const data = await tournamentService.registerTeam(
      parseInt(req.params.id, 10),
      req.body.team_id,
      req.user.id
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function closeRegistration(req, res, next) {
  try {
    const data = await tournamentService.closeRegistration(parseInt(req.params.id, 10), req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function generateBracket(req, res, next) {
  try {
    const data = await tournamentService.generateBracket(parseInt(req.params.id, 10), req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getBracket(req, res, next) {
  try {
    const data = await tournamentService.getBracket(parseInt(req.params.id, 10));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getMatches(req, res, next) {
  try {
    const data = await tournamentService.getMatches(parseInt(req.params.id, 10));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAll, getById, create, update, remove,
  registerTeam, closeRegistration, generateBracket, getBracket, getMatches,
};
