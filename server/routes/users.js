const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// ---- Helpers ----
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

// ---- GET /api/users/me ----
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const scheduleRows = db.prepare('SELECT * FROM schedules WHERE user_id = ?').all(req.userId);
  const blockedRows  = db.prepare('SELECT * FROM blocked_dates WHERE user_id = ?').all(req.userId);

  res.json(buildUserProfile(user, scheduleRows, blockedRows));
});

// ---- PATCH /api/users/me ----
router.patch('/me', requireAuth, (req, res) => {
  const fieldMap = {
    name: 'name',
    username: 'username',
    bio: 'bio',
    timezone: 'timezone',
    avatarColor: 'avatar_color',
  };

  const updates = {};
  for (const [clientKey, dbCol] of Object.entries(fieldMap)) {
    if (req.body[clientKey] !== undefined) {
      updates[dbCol] = req.body[clientKey];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update.' });
  }

  // Enforce username uniqueness
  if (updates.username) {
    const conflict = db.prepare(
      'SELECT id FROM users WHERE username = ? AND id != ?'
    ).get(updates.username, req.userId);
    if (conflict) return res.status(409).json({ error: 'Username is already taken.' });
  }

  const setClauses = Object.keys(updates).map((col) => `${col} = ?`).join(', ');
  db.prepare(`UPDATE users SET ${setClauses} WHERE id = ?`).run(
    ...Object.values(updates),
    req.userId
  );

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  const scheduleRows = db.prepare('SELECT * FROM schedules WHERE user_id = ?').all(req.userId);
  const blockedRows  = db.prepare('SELECT * FROM blocked_dates WHERE user_id = ?').all(req.userId);

  res.json(buildUserProfile(user, scheduleRows, blockedRows));
});

// ---- PUT /api/users/me/schedule ----
router.put('/me/schedule', requireAuth, (req, res) => {
  const { schedule } = req.body;
  if (!schedule || typeof schedule !== 'object') {
    return res.status(400).json({ error: 'A schedule object is required.' });
  }

  const upsert = db.prepare(`
    INSERT INTO schedules (user_id, day_key, enabled, start_time, end_time)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, day_key)
    DO UPDATE SET enabled = excluded.enabled,
                  start_time = excluded.start_time,
                  end_time = excluded.end_time
  `);

  const upsertMany = db.transaction((entries) => {
    for (const [day, cfg] of entries) {
      upsert.run(req.userId, day, cfg.enabled ? 1 : 0, cfg.start, cfg.end);
    }
  });

  upsertMany(Object.entries(schedule));
  res.json({ ok: true });
});

// ---- POST /api/users/me/blocked-dates ----
router.post('/me/blocked-dates', requireAuth, (req, res) => {
  const { date, reason } = req.body;
  if (!date) return res.status(400).json({ error: 'Date is required.' });

  db.prepare(`
    INSERT OR IGNORE INTO blocked_dates (user_id, date, reason) VALUES (?, ?, ?)
  `).run(req.userId, date, reason || null);

  res.status(201).json({ ok: true });
});

// ---- DELETE /api/users/me/blocked-dates/:date ----
router.delete('/me/blocked-dates/:date', requireAuth, (req, res) => {
  db.prepare('DELETE FROM blocked_dates WHERE user_id = ? AND date = ?')
    .run(req.userId, req.params.date);
  res.json({ ok: true });
});

// ---- GET /api/users/:username  (public) ----
// NOTE: keep this LAST so it doesn't shadow the /me routes
router.get('/:username', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const scheduleRows = db.prepare('SELECT * FROM schedules WHERE user_id = ?').all(user.id);
  const blockedRows  = db.prepare('SELECT * FROM blocked_dates WHERE user_id = ?').all(user.id);
  const bookingRows  = db.prepare(
    `SELECT date, start_time FROM bookings
     WHERE user_id = ? AND status = 'confirmed'`
  ).all(user.id);

  res.json({
    id: user.id,
    name: user.name,
    username: user.username,
    bio: user.bio || '',
    avatarColor: user.avatar_color,
    timezone: user.timezone,
    schedule: buildSchedule(scheduleRows),
    blockedDates: blockedRows.map((b) => ({ date: b.date, reason: b.reason || undefined })),
    // Pre-computed map: { "2026-08-25": ["14:00", "15:00"] }
    bookedSlotsByDate: bookingRows.reduce((acc, row) => {
      if (!acc[row.date]) acc[row.date] = [];
      acc[row.date].push(row.start_time);
      return acc;
    }, {}),
    createdAt: user.created_at,
  });
});

module.exports = router;
