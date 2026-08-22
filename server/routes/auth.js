const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// ---- Constants ----
const AVATAR_COLORS = [
  '#E5484D', '#F59E0B', '#10B981', '#3B82F6',
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
];

const DEFAULT_SCHEDULE = {
  mon: { enabled: true,  start: '09:00', end: '17:00' },
  tue: { enabled: true,  start: '09:00', end: '17:00' },
  wed: { enabled: true,  start: '09:00', end: '17:00' },
  thu: { enabled: true,  start: '09:00', end: '17:00' },
  fri: { enabled: true,  start: '09:00', end: '15:00' },
  sat: { enabled: false, start: '10:00', end: '18:00' },
  sun: { enabled: false, start: '10:00', end: '18:00' },
};

// ---- Helpers ----
function insertDefaultSchedule(userId) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO schedules (user_id, day_key, enabled, start_time, end_time)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const [day, cfg] of Object.entries(DEFAULT_SCHEDULE)) {
    insert.run(userId, day, cfg.enabled ? 1 : 0, cfg.start, cfg.end);
  }
}

function buildSchedule(rows) {
  const schedule = {};
  for (const row of rows) {
    schedule[row.day_key] = {
      enabled: row.enabled === 1,
      start: row.start_time,
      end: row.end_time,
    };
  }
  return schedule;
}

function buildUserProfile(user, scheduleRows, blockedRows) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username || '',
    bio: user.bio || '',
    avatarColor: user.avatar_color,
    timezone: user.timezone,
    schedule: buildSchedule(scheduleRows),
    blockedDates: blockedRows.map((b) => ({ date: b.date, reason: b.reason || undefined })),
    createdAt: user.created_at,
  };
}

// ---- POST /api/auth/signup ----
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, username, bio, avatar_color, timezone, created_at)
    VALUES (?, ?, ?, ?, NULL, '', ?, 'America/New_York', ?)
  `).run(id, name.trim(), email.toLowerCase(), passwordHash, avatarColor, createdAt);

  insertDefaultSchedule(id);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const scheduleRows = db.prepare('SELECT * FROM schedules WHERE user_id = ?').all(id);

  const profile = buildUserProfile(user, scheduleRows, []);
  const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: '30d' });

  res.status(201).json({ token, user: profile });
});

// ---- POST /api/auth/login ----
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const scheduleRows = db.prepare('SELECT * FROM schedules WHERE user_id = ?').all(user.id);
  const blockedRows  = db.prepare('SELECT * FROM blocked_dates WHERE user_id = ?').all(user.id);

  const profile = buildUserProfile(user, scheduleRows, blockedRows);
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });

  res.json({ token, user: profile });
});

module.exports = router;
