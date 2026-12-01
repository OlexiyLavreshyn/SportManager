const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/user.repository');
const { createError } = require('../middleware/error.middleware');

async function register({ name, email, password }) {
  const existing = await userRepo.findByEmail(email);
  if (existing) {
    throw createError(409, 'Email already in use');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepo.create({ name, email, passwordHash, role: 'USER' });
  const token = signToken(user);
  return { token, user };
}

async function login({ email, password }) {
  console.log("login1");
  const userWithHash = await userRepo.findByEmail(email);
  if (!userWithHash) {
    throw createError(401, 'Invalid email or password');
  }
  const match = await bcrypt.compare(password, userWithHash.password_hash);
  if (!match) {
    throw createError(401, 'Invalid email or password');
  }
  console.log("login2");
  const user = {
    id: userWithHash.id,
    name: userWithHash.name,
    email: userWithHash.email,
    role: userWithHash.role,
    created_at: userWithHash.created_at,
  };
  const token = signToken(user);
  return { token, user };
}

async function me(userId) {
  const user = await userRepo.findById(userId);
  if (!user) throw createError(404, 'User not found');
  return user;
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { register, login, me };
