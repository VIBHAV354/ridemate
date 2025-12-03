const express = require('express');
const pool = require('../db');
const auth = require('../authMiddleware');

const router = express.Router();

// GET /rides/feed
router.get('/feed', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
              u.name as requester_name, u.mobile as requester_mobile, u.email as requester_email
       FROM rides r
       JOIN users u ON u.id = r.requester_id
       WHERE r.status = 'open'
         AND r.created_at >= NOW() - INTERVAL '30 minutes'
       ORDER BY r.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Feed error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /rides (create ride)
router.post('/', auth, async (req, res) => {
  const userId = req.user.id;
  const { pickup_address, drop_address } = req.body;

  if (!pickup_address || !drop_address) {
    return res.status(400).json({ message: 'Missing addresses' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO rides 
       (requester_id, pickup_address, drop_address, status) 
       VALUES ($1,$2,$3,'open')
       RETURNING *`,
      [userId, pickup_address, drop_address]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Create ride error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /rides/:id/accept
router.post('/:id/accept', auth, async (req, res) => {
  const userId = req.user.id;
  const rideId = req.params.id;

  try {
    const { rows } = await pool.query(
      `SELECT * FROM rides
       WHERE id = $1
         AND status = 'open'
         AND created_at >= NOW() - INTERVAL '30 minutes'`,
      [rideId]
    );
    if (rows.length === 0) {
      return res.status(400).json({ message: 'Ride not available' });
    }

    await pool.query(
      `UPDATE rides 
       SET status = 'accepted', driver_id = $1, accepted_at = NOW()
       WHERE id = $2`,
      [userId, rideId]
    );

    res.json({ message: 'Ride accepted' });
  } catch (err) {
    console.error('Accept ride error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /rides/active
router.get('/active', auth, async (req, res) => {
  const userId = req.user.id;

  try {
    const { rows } = await pool.query(
      `SELECT r.*,
              ru.name as requester_name, ru.mobile as requester_mobile, ru.email as requester_email,
              du.name as driver_name, du.mobile as driver_mobile, du.email as driver_email
       FROM rides r
       JOIN users ru ON ru.id = r.requester_id
       LEFT JOIN users du ON du.id = r.driver_id
       WHERE r.status = 'accepted'
         AND (r.requester_id = $1 OR r.driver_id = $1)
       ORDER BY r.accepted_at DESC
       LIMIT 1`,
      [userId]
    );
    if (rows.length === 0) return res.json(null);
    res.json(rows[0]);
  } catch (err) {
    console.error('Active ride error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
