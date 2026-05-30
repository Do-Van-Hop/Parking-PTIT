const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');

const dbPath = path.join(__dirname, 'parking.db');
const db = new Database(dbPath);

// 1. Thêm vài phương tiện (nếu chưa có)
const vehicles = [
  { plate_number: '30A-12345', owner_name: 'Nguyễn Văn An', vehicle_type: 'motorbike' },
  { plate_number: '29B-67890', owner_name: 'Trần Thị Bình', vehicle_type: 'car' },
  { plate_number: '51C-11111', owner_name: 'Lê Văn Cường', vehicle_type: 'motorbike' },
  { plate_number: '88D-22222', owner_name: 'Phạm Thị Dung', vehicle_type: 'car' },
  { plate_number: '77E-33333', owner_name: 'Hoàng Văn Em', vehicle_type: 'motorbike' },
  { plate_number: '34F-44444', owner_name: 'Ngô Thị Phương', vehicle_type: 'car' },
  { plate_number: '19G-55555', owner_name: 'Vũ Văn Giang', vehicle_type: 'motorbike' },
  { plate_number: '62H-66666', owner_name: 'Đặng Thị Hoa', vehicle_type: 'car' },
  { plate_number: '93I-77777', owner_name: 'Bùi Văn Inh', vehicle_type: 'motorbike' },
  { plate_number: '45K-88888', owner_name: 'Đỗ Thị Khánh', vehicle_type: 'car' },
];

const insertVehicle = db.prepare(`
  INSERT OR IGNORE INTO vehicle (plate_number, owner_name, vehicle_type) 
  VALUES (?, ?, ?)
`);
vehicles.forEach(v => {
  insertVehicle.run(v.plate_number, v.owner_name, v.vehicle_type);
});
console.log(`Added ${vehicles.length} vehicles`);

// 2. Lấy danh sách slot để gán
const slots = db.prepare('SELECT id, slot_name FROM parking_slot').all();

// 3. Thêm parking logs (một số đang active, một số completed)
// Active logs (xe đang trong bãi) - 5 xe
const activeLogs = [
  { vehicle_plate: '30A-12345', slot_name: 'A01', checkin_time: '2025-05-30 08:15:00' },
  { vehicle_plate: '29B-67890', slot_name: 'B03', checkin_time: '2025-05-30 09:30:00' },
  { vehicle_plate: '51C-11111', slot_name: 'C05', checkin_time: '2025-05-30 10:00:00' },
  { vehicle_plate: '88D-22222', slot_name: 'A07', checkin_time: '2025-05-30 11:20:00' },
  { vehicle_plate: '77E-33333', slot_name: 'B10', checkin_time: '2025-05-30 13:45:00' },
];

// Completed logs (xe đã ra) - 8 xe, có checkout_time
const completedLogs = [
  { vehicle_plate: '34F-44444', slot_name: 'C02', checkin_time: '2025-05-30 07:00:00', checkout_time: '2025-05-30 08:30:00' },
  { vehicle_plate: '19G-55555', slot_name: 'A04', checkin_time: '2025-05-30 08:00:00', checkout_time: '2025-05-30 10:15:00' },
  { vehicle_plate: '62H-66666', slot_name: 'B07', checkin_time: '2025-05-30 09:00:00', checkout_time: '2025-05-30 11:45:00' },
  { vehicle_plate: '93I-77777', slot_name: 'C09', checkin_time: '2025-05-30 10:30:00', checkout_time: '2025-05-30 12:20:00' },
  { vehicle_plate: '45K-88888', slot_name: 'A10', checkin_time: '2025-05-30 12:00:00', checkout_time: '2025-05-30 14:00:00' },
  { vehicle_plate: '30A-12345', slot_name: 'B02', checkin_time: '2025-05-29 15:00:00', checkout_time: '2025-05-29 17:30:00' }, // hôm qua
  { vehicle_plate: '29B-67890', slot_name: 'C04', checkin_time: '2025-05-29 08:00:00', checkout_time: '2025-05-29 16:00:00' },
  { vehicle_plate: '51C-11111', slot_name: 'A09', checkin_time: '2025-05-28 09:15:00', checkout_time: '2025-05-28 18:00:00' },
];

// Helper lấy vehicle_id từ plate_number
function getVehicleId(plate) {
  const v = db.prepare('SELECT id FROM vehicle WHERE plate_number = ?').get(plate);
  return v ? v.id : null;
}

function getSlotId(slotName) {
  const s = db.prepare('SELECT id FROM parking_slot WHERE slot_name = ?').get(slotName);
  return s ? s.id : null;
}

// Chèn active logs
const insertActiveLog = db.prepare(`
  INSERT OR IGNORE INTO parking_log (vehicle_id, slot_id, checkin_time, status)
  VALUES (?, ?, ?, 'active')
`);
for (const log of activeLogs) {
  const vehicleId = getVehicleId(log.vehicle_plate);
  const slotId = getSlotId(log.slot_name);
  if (vehicleId && slotId) {
    insertActiveLog.run(vehicleId, slotId, log.checkin_time);
    // Cập nhật slot thành occupied
    db.prepare("UPDATE parking_slot SET status = 'occupied' WHERE id = ?").run(slotId);
  }
}
console.log('Added active logs');

// Chèn completed logs
const insertCompletedLog = db.prepare(`
  INSERT OR IGNORE INTO parking_log (vehicle_id, slot_id, checkin_time, checkout_time, status)
  VALUES (?, ?, ?, ?, 'completed')
`);
for (const log of completedLogs) {
  const vehicleId = getVehicleId(log.vehicle_plate);
  const slotId = getSlotId(log.slot_name);
  if (vehicleId && slotId) {
    insertCompletedLog.run(vehicleId, slotId, log.checkin_time, log.checkout_time);
    // Không cập nhật slot vì xe đã ra
  }
}
console.log('Added completed logs');

// 4. Đảm bảo các slot khác vẫn available
console.log('Seeding completed');
db.close();