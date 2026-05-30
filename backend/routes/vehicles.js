const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const { verifyToken, requireGuard } = require('../middleware/auth');

const router = express.Router();
const dbPath = path.join(__dirname, '../db/parking.db');
const db = new Database(dbPath);

// Helper: get vehicle by plate, create if not exists
function getOrCreateVehicle(plate_number, owner_name) {
  let vehicle = db.prepare('SELECT * FROM vehicle WHERE plate_number = ?').get(plate_number);
  if (!vehicle) {
    const insert = db.prepare('INSERT INTO vehicle (plate_number, owner_name) VALUES (?, ?)');
    const info = insert.run(plate_number, owner_name || null);
    vehicle = db.prepare('SELECT * FROM vehicle WHERE id = ?').get(info.lastInsertRowid);
  }
  return vehicle;
}

// POST /api/checkin
router.post('/checkin', verifyToken, requireGuard, (req, res) => {
  const { plate_number, owner_name, slot_id } = req.body;
  if (!plate_number || !slot_id) {
    return res.status(400).json({ error: 'Plate number and slot_id required' });
  }

  const slot = db.prepare('SELECT * FROM parking_slot WHERE id = ?').get(slot_id);
  if (!slot) return res.status(404).json({ error: 'Slot not found' });
  if (slot.status !== 'available') {
    return res.status(400).json({ error: 'Slot is not available' });
  }

  const vehicle = getOrCreateVehicle(plate_number, owner_name);

  const activeLog = db.prepare('SELECT * FROM parking_log WHERE vehicle_id = ? AND status = ?')
    .get(vehicle.id, 'active');
  if (activeLog) {
    return res.status(400).json({ error: 'Vehicle is already parked (active log exists)' });
  }

  const insertLog = db.prepare(`
    INSERT INTO parking_log (vehicle_id, slot_id, checkin_time, status)
    VALUES (?, ?, datetime('now'), ?)
  `);
  const logInfo = insertLog.run(vehicle.id, slot_id, 'active');

  db.prepare('UPDATE parking_slot SET status = ? WHERE id = ?').run('occupied', slot_id);

  const newLog = db.prepare('SELECT * FROM parking_log WHERE id = ?').get(logInfo.lastInsertRowid);
  res.status(201).json({
    message: 'Check-in successful',
    log: newLog,
    vehicle,
    slot
  });
});

// POST /api/checkout/:logId
router.post('/checkout/:logId', verifyToken, requireGuard, (req, res) => {
  const { logId } = req.params;

  const log = db.prepare(`
    SELECT pl.*, ps.slot_name, v.plate_number 
    FROM parking_log pl
    JOIN parking_slot ps ON pl.slot_id = ps.id
    JOIN vehicle v ON pl.vehicle_id = v.id
    WHERE pl.id = ? AND pl.status = ?
  `).get(logId, 'active');

  if (!log) {
    return res.status(404).json({ error: 'Active parking log not found' });
  }

  db.prepare(`
    UPDATE parking_log 
    SET checkout_time = datetime('now'), status = ?
    WHERE id = ?
  `).run('completed', logId);

  db.prepare('UPDATE parking_slot SET status = ? WHERE id = ?').run('available', log.slot_id);

  res.json({ message: 'Check-out successful', logId, slot_id: log.slot_id, plate_number: log.plate_number });
});

// GET /api/vehicles/active   (đã thêm prefix /vehicles)
router.get('/vehicles/active', verifyToken, (req, res) => {
  const active = db.prepare(`
    SELECT pl.id as log_id, v.plate_number, v.owner_name, ps.slot_name, ps.id as slot_id, pl.checkin_time
    FROM parking_log pl
    JOIN vehicle v ON pl.vehicle_id = v.id
    JOIN parking_slot ps ON pl.slot_id = ps.id
    WHERE pl.status = ?
    ORDER BY pl.checkin_time DESC
  `).all('active');
  res.json(active);
});

// GET /api/vehicles/history   (đã thêm prefix /vehicles)
router.get('/vehicles/history', verifyToken, (req, res) => {
  const history = db.prepare(`
    SELECT pl.id, v.plate_number, v.owner_name, ps.slot_name, 
           pl.checkin_time, pl.checkout_time,
           CASE 
             WHEN pl.checkout_time IS NOT NULL 
             THEN ROUND((JULIANDAY(pl.checkout_time) - JULIANDAY(pl.checkin_time)) * 24 * 60, 0)
             ELSE NULL
           END as duration_minutes
    FROM parking_log pl
    JOIN vehicle v ON pl.vehicle_id = v.id
    JOIN parking_slot ps ON pl.slot_id = ps.id
    WHERE date(pl.checkin_time) = date('now')
    ORDER BY pl.checkin_time DESC
  `).all();
  res.json(history);
});

module.exports = router;