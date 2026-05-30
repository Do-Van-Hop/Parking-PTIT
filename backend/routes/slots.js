const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();
const dbPath = path.join(__dirname, '../db/parking.db');
const db = new Database(dbPath);

// GET /api/slots - all slots with current status
router.get('/', verifyToken, (req, res) => {
  const slots = db.prepare('SELECT * FROM parking_slot ORDER BY id').all();
  res.json(slots);
});

// PATCH /api/slots/:id/status - toggle status (admin only)
router.patch('/:id/status', verifyToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['available', 'occupied'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const slot = db.prepare('SELECT * FROM parking_slot WHERE id = ?').get(id);
  if (!slot) {
    return res.status(404).json({ error: 'Slot not found' });
  }

  db.prepare('UPDATE parking_slot SET status = ? WHERE id = ?').run(status, id);
  res.json({ message: 'Slot status updated', id, status });
});

module.exports = router;