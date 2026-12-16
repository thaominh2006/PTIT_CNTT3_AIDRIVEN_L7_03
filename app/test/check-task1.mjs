// Kiểm task 1: migration thêm cột equipment trên database theo schema cũ.
// Cần chạy khi chưa có server/data.db (script tự tạo database cũ với 3 lịch mẫu).
import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const dbPath = fileURLToPath(new URL('../server/data.db', import.meta.url));
if (existsSync(dbPath)) {
    console.error('Đã có server/data.db. Hãy đổi tên hoặc xóa file này rồi chạy lại.');
    process.exit(1);
}

const old = new DatabaseSync(dbPath);
old.exec(`
  CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL);
  CREATE TABLE bookings (
    id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms(id), owner TEXT NOT NULL,
    title TEXT NOT NULL, date TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL,
    cancelled_at TEXT
  );
  INSERT INTO rooms VALUES (1, 'Phòng Sen', 6), (2, 'Phòng Trúc', 10), (3, 'Phòng Mai', 20);
  INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES
    (1, 'Nam', 'Họp nhóm tuần', '2026-12-14', '09:00', '10:00'),
    (3, 'Nam', 'Demo cho khách', '2026-12-15', '14:00', '15:30'),
    (2, 'Hà', 'Phỏng vấn', '2026-12-14', '13:30', '14:30');
`);
const FIELDS = 'id, owner, title, date, start_time, end_time, cancelled_at';
const before = JSON.stringify(old.prepare(`SELECT ${FIELDS} FROM bookings ORDER BY id`).all());
old.close();

let fail = 0;
const check = (name, ok) => {
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}`);
    if (!ok) fail++;
};

// Lần khởi động 1 và lần 2 (query string ép Node nạp lại module để chạy migration lần nữa).
const { db: db1 } = await import('../server/db.js?lan=1');
const afterFirst = JSON.stringify(db1.prepare(`SELECT ${FIELDS} FROM bookings ORDER BY id`).all());
db1.close();
const { db: db2 } = await import('../server/db.js?lan=2');
const columns = db2.prepare('PRAGMA table_info(bookings)').all().map((c) => c.name);
const afterSecond = JSON.stringify(db2.prepare(`SELECT ${FIELDS} FROM bookings ORDER BY id`).all());
const equipments = db2.prepare('SELECT equipment FROM bookings').all().map((r) => r.equipment);

check('Cột equipment tồn tại', columns.includes('equipment'));
check('Chạy migration hai lần không thêm cột trùng', columns.filter((c) => c === 'equipment').length === 1);
check('Ba lịch cũ giữ nguyên id, owner, title, date, giờ, cancelled_at', before === afterFirst && before === afterSecond);
check('Mỗi lịch cũ có equipment là []', equipments.length === 3 && equipments.every((e) => e === '[]'));
process.exit(fail ? 1 : 0);