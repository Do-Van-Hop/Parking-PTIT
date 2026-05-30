const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();
const dbPath = path.join(__dirname, '../db/parking.db');
const db = new Database(dbPath);

// GET /api/stats/summary
router.get('/summary', verifyToken, (req, res) => {
  // Total slots
  const totalSlots = db.prepare('SELECT COUNT(*) as count FROM parking_slot').get().count;
  // Available slots - sửa: thêm nháy đơn cho 'available'
  const available = db.prepare('SELECT COUNT(*) as count FROM parking_slot WHERE status = \'available\'').get().count;
  // Occupied slots - thêm nháy đơn cho 'occupied'
  const occupied = db.prepare('SELECT COUNT(*) as count FROM parking_slot WHERE status = \'occupied\'').get().count;
  // Vehicles today (check-ins)
  const vehiclesToday = db.prepare(`
    SELECT COUNT(*) as count FROM parking_log 
    WHERE date(checkin_time) = date('now')
  `).get().count;

  res.json({
    totalSlots,
    available,
    occupied,
    vehiclesToday
  });
});

// GET /api/stats/hourly - vehicles per hour today (6h-18h)
router.get('/hourly', verifyToken, requireAdmin, (req, res) => {
  const hourly = db.prepare(`
    SELECT strftime('%H', checkin_time) as hour, COUNT(*) as count
    FROM parking_log
    WHERE date(checkin_time) = date('now')
    GROUP BY hour
    ORDER BY hour
  `).all();

  // Fill missing hours 6-18 with 0
  const hoursMap = {};
  for (let i = 6; i <= 18; i++) {
    const h = i.toString().padStart(2, '0');
    hoursMap[h] = 0;
  }
  hourly.forEach(h => { hoursMap[h.hour] = h.count; });

  const labels = [];
  const data = [];
  for (let i = 6; i <= 18; i++) {
    const h = i.toString().padStart(2, '0');
    labels.push(`${i}:00`);
    data.push(hoursMap[h]);
  }
  res.json({ labels, data });
});

// GET /api/stats/occupancy - 7 days occupancy rate
router.get('/occupancy', verifyToken, requireAdmin, (req, res) => {
  const totalSlots = db.prepare('SELECT COUNT(*) as total FROM parking_slot').get().total;

  const sevenDays = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().slice(0, 10);
    // Đếm slot đã có xe (occupied) ít nhất một lần trong ngày
    const occupiedSlots = db.prepare(`
      SELECT COUNT(DISTINCT slot_id) as occupied_count
      FROM parking_log
      WHERE date(checkin_time) <= ? AND (checkout_time IS NULL OR date(checkout_time) >= ?)
    `).get(dateStr, dateStr).occupied_count;
    const occupancyRate = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;
    sevenDays.push({ date: dateStr, occupancyRate });
  }
  res.json(sevenDays);
});

module.exports = router;