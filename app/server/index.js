import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

const ALLOWED_EQUIPMENT = ['Máy chiếu', 'Micro', 'Bảng trắng'];

const isValidEquipment = (equipment) =>
  Array.isArray(equipment) &&
  equipment.every((item) => ALLOWED_EQUIPMENT.includes(item));

const normalizeEquipment = (equipment) =>
  ALLOWED_EQUIPMENT.filter((item) => equipment.includes(item));

const parseBooking = (row) => {
  if (!row) return row;
  const { equipmentJson, ...booking } = row;
  let equipment = [];
  try {
    equipment = JSON.parse(equipmentJson || '[]');
  } catch {
    equipment = [];
  }
  return { ...booking, equipment };
};

const BOOKING_SELECT = `
  SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
         b.date, b.start_time AS startTime, b.end_time AS endTime,
         b.equipment AS equipmentJson
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

const PORT = Number(process.env.PORT) || 5191;
const DIST_DIR = fileURLToPath(new URL('../dist/', import.meta.url));
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// Phục vụ giao diện đã build trong thư mục dist; địa chỉ không có đuôi tệp trả về index.html.
const serveStatic = async (response, pathname) => {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return send(response, 400, { error: 'Địa chỉ không hợp lệ' });
  }
  const target = normalize(join(DIST_DIR, extname(decoded) ? decoded : 'index.html'));
  if (!target.startsWith(DIST_DIR)) return send(response, 404, { error: 'Không tìm thấy' });
  try {
    const data = await readFile(target);
    response.writeHead(200, {
      'content-type': MIME_TYPES[extname(target)] || 'application/octet-stream',
      'cache-control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    return response.end(data);
  } catch {
    return send(response, 404, { error: 'Không tìm thấy (đã chạy npm run build chưa?)' });
  }
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const baseQuery = `${BOOKING_SELECT} WHERE b.cancelled_at IS NULL`;
    const rows = owner
      ? db.prepare(`${baseQuery} AND b.owner = ? ORDER BY b.date ASC, b.start_time ASC`).all(owner)
      : db.prepare(`${baseQuery} ORDER BY b.date ASC, b.start_time ASC`).all();
    return send(response, 200, rows.map(parseBooking));
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, { error: 'Thông tin chưa hợp lệ' });
    }
    const { roomId, owner, title, date, startTime, endTime } = body || {};
    const requestedEquipment = body && Object.hasOwn(body, 'equipment') ? body.equipment : [];
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime || !isValidEquipment(requestedEquipment)) {
      return send(response, 400, { error: 'Thông tin chưa hợp lệ' });
    }
    const equipment = normalizeEquipment(requestedEquipment);
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND cancelled_at IS NULL AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, { error: 'Phòng đã có người đặt trong giờ này' });
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, equipment) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime, JSON.stringify(equipment),
    );
    return send(response, 201, { ok: true });
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const result = db
      .prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL')
      .run(new Date().toISOString(), id);
    if (result.changes === 0) {
      return send(response, 404, { error: 'Không tìm thấy' });
    }
    return send(response, 200, { ok: true });
  }
  const rescheduleMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/reschedule$/);
  if (request.method === 'PATCH' && rescheduleMatch) {
    const id = Number(rescheduleMatch[1]);
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, { error: 'Thông tin chưa hợp lệ' });
    }
    const { startTime, endTime } = body || {};
    if (!startTime || !endTime || endTime <= startTime) {
      return send(response, 400, { error: 'Thông tin chưa hợp lệ' });
    }
    const existing = db
      .prepare('SELECT id, room_id, owner, title, date, equipment FROM bookings WHERE id = ? AND cancelled_at IS NULL')
      .get(id);
    if (!existing) {
      return send(response, 404, { error: 'Không tìm thấy' });
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND cancelled_at IS NULL AND id != ? AND start_time < ? AND end_time > ?')
      .get(existing.room_id, existing.date, id, endTime, startTime);
    if (clash) {
      return send(response, 409, { error: 'Phòng đã có người đặt trong giờ này' });
    }
    let newId;
    db.exec('BEGIN');
    try {
      const updated = db
        .prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL')
        .run(new Date().toISOString(), id);
      if (updated.changes === 0) {
        db.exec('ROLLBACK');
        return send(response, 404, { error: 'Không tìm thấy' });
      }
      const inserted = db
        .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, equipment) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(existing.room_id, existing.owner, existing.title, existing.date, startTime, endTime, existing.equipment || '[]');
      newId = Number(inserted.lastInsertRowid);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    const booking = parseBooking(db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(newId));
    return send(response, 200, { ok: true, booking });
  }
  if (request.method === 'GET' && !url.pathname.startsWith('/api/')) {
    return serveStatic(response, url.pathname);
  }
  return send(response, 404, { error: 'Không tìm thấy' });
}).listen(PORT, () => console.log(`Máy chủ chạy ở cổng ${PORT}`));