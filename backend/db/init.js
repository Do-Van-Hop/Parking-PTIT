const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');

const dbPath = path.join(__dirname, 'parking.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  -- Users table
  CREATE TABLE IF NOT EXISTS user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'guard')) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- ParkingSlot table
  CREATE TABLE IF NOT EXISTS parking_slot (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slot_name TEXT NOT NULL UNIQUE,   -- thêm UNIQUE
    status TEXT CHECK(status IN ('available', 'occupied')) DEFAULT 'available',
    floor TEXT DEFAULT 'Ground'
  );

  -- Vehicle table
  CREATE TABLE IF NOT EXISTS vehicle (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plate_number TEXT UNIQUE NOT NULL,
    owner_name TEXT,
    vehicle_type TEXT DEFAULT 'motorbike'
  );

  -- ParkingLog table
  CREATE TABLE IF NOT EXISTS parking_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id INTEGER NOT NULL,
    slot_id INTEGER NOT NULL,
    checkin_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    checkout_time DATETIME,
    status TEXT CHECK(status IN ('active', 'completed')) DEFAULT 'active',
    FOREIGN KEY (vehicle_id) REFERENCES vehicle(id) ON DELETE CASCADE,
    FOREIGN KEY (slot_id) REFERENCES parking_slot(id) ON DELETE CASCADE
  );
`);

// Seed parking slots (30 slots: A01-A10, B01-B10, C01-C10)
const slotNames = [];
for (let i = 1; i <= 10; i++) slotNames.push(`A${i.toString().padStart(2, '0')}`);
for (let i = 1; i <= 10; i++) slotNames.push(`B${i.toString().padStart(2, '0')}`);
for (let i = 1; i <= 10; i++) slotNames.push(`C${i.toString().padStart(2, '0')}`);

const insertSlot = db.prepare(`
  INSERT OR IGNORE INTO parking_slot (slot_name, floor) 
  VALUES (?, ?)
`);

slotNames.forEach(name => {
  let floor = 'Ground';
  if (name.startsWith('C')) floor = 'Floor 2';
  insertSlot.run(name, floor);
});

// Seed default users
const adminPassword = bcrypt.hashSync('admin123', 10);
const guardPassword = bcrypt.hashSync('guard123', 10);

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO user (username, password, role) 
  VALUES (?, ?, ?)
`);

insertUser.run('admin', adminPassword, 'admin');
insertUser.run('guard1', guardPassword, 'guard');

console.log('Database initialized with tables and seed data.');

// Chỉ insert nếu bảng parking_slot chưa có dữ liệu
const count = db.prepare('SELECT COUNT(*) as count FROM parking_slot').get().count;
if (count === 0) {
  const insertSlot = db.prepare(`
    INSERT INTO parking_slot (slot_name, floor) VALUES (?, ?)
  `);
  slotNames.forEach(name => {
    let floor = 'Ground';
    if (name.startsWith('C')) floor = 'Floor 2';
    insertSlot.run(name, floor);
  });
  console.log('Seeded parking slots');
} else {
  console.log('Parking slots already exist, skipping seed');
}
db.close();