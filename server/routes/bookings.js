const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function rowToBooking(row) {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    guestName: row.guest_name,
    guestEmail: row.guest_email,
    status: row.status,
    createdAt: row.created_at,
  };
}

// ---- GET /api/bookings  (auth required) ----
router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare(
    'SELECT * FROM bookings WHERE user_id = ? ORDER BY date DESC, start_time DESC'
  ).all(req.userId);
  res.json(rows.map(rowToBooking));
});

// ---- POST /api/bookings  (public — guest creates booking) ----
router.post('/', (req, res) => {
  const { userId, date, startTime, endTime, guestName, guestEmail } = req.body;

  if (!userId || !date || !startTime || !endTime || !guestName || !guestEmail) {
    return res.status(400).json({ error: 'All booking fields are required.' });
  }

  // Verify the target user exists
  const targetUser = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
  if (!targetUser) return res.status(404).json({ error: 'User not found.' });

  // Reject double-booking
  const conflict = db.prepare(
    `SELECT id FROM bookings
     WHERE user_id = ? AND date = ? AND start_time = ? AND status = 'confirmed'`
  ).get(userId, date, startTime);
  if (conflict) {
    return res.status(409).json({ error: 'This time slot is already booked. Please choose another.' });
  }

  const id = uuidv4();
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO bookings (id, user_id, date, start_time, end_time, guest_name, guest_email, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
  `).run(id, userId, date, startTime, endTime, guestName, guestEmail, createdAt);

  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  res.status(201).json(rowToBooking(row));
});

module.exports = router;
