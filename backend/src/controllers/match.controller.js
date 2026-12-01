const { validationResult } = require('express-validator');
const matchService = require('../services/match.service');
const checkinService = require('../services/checkin.service');

async function getById(req, res, next) {
  try {
    const data = await matchService.getById(parseInt(req.params.id, 10));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function submitResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: errors.array()[0].msg });
  }
  try {
    const { team1_score, team2_score } = req.body;
    const data = await matchService.submitResult(
      parseInt(req.params.id, 10),
      { team1Score: team1_score, team2Score: team2_score },
      req.user.id
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: errors.array()[0].msg });
  }
  try {
    const { team1_score, team2_score } = req.body;
    const data = await matchService.updateResult(
      parseInt(req.params.id, 10),
      { team1Score: team1_score, team2Score: team2_score },
      req.user.id
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function checkIn(req, res, next) {
  console.log(req.body);
  try {
    const { team_id } = req.body;
    if (!team_id) {
      return res.status(422).json({ success: false, message: 'team_id is required' });
    }
    const data = await checkinService.checkIn(
      parseInt(req.params.id, 10),
      team_id,
      req.user.id
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getCheckIns(req, res, next) {
  try {
    const data = await checkinService.getCheckIns(parseInt(req.params.id, 10));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { getById, submitResult, updateResult, checkIn, getCheckIns };
