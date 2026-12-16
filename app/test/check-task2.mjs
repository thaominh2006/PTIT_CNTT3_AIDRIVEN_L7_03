// Kiểm task 2: API thiết bị. Cần chạy server (npm run server) trên database vừa tạo bởi check-task1.
const API = 'http://localhost:5191/api/bookings';
const json = { 'content-type': 'application/json' };
const getAll = async () => (await fetch(API)).json();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let fail = 0;
const check = (name, ok) => {
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}`);
    if (!ok) fail++;
};

const base = { roomId: 2, owner: 'Nam', title: 'Kiểm thiết bị', date: '2026-12-20', startTime: '09:00', endTime: '10:00' };
const oldBookings = await getAll();

const created = await fetch(API, { method: 'POST', headers: json, body: JSON.stringify({ ...base, equipment: ['Micro', 'Máy chiếu'] }) });
check('POST với ["Micro","Máy chiếu"] trả 201', created.status === 201);

const afterCreate = await getAll();
const mine = afterCreate.find((b) => b.title === 'Kiểm thiết bị');
check('GET trả equipment là mảng ["Máy chiếu","Micro"] (đã sắp theo spec)', mine && same(mine.equipment, ['Máy chiếu', 'Micro']));

const bad = await fetch(API, { method: 'POST', headers: json, body: JSON.stringify({ ...base, startTime: '11:00', endTime: '12:00', equipment: ['Tivi'] }) });
check('POST với ["Tivi"] trả 400', bad.status === 400);
check('Số lịch không tăng sau khi bị từ chối', (await getAll()).length === afterCreate.length);

const moved = await fetch(`${API}/${mine.id}/reschedule`, { method: 'PATCH', headers: json, body: JSON.stringify({ startTime: '14:00', endTime: '15:00' }) });
const movedBody = await moved.json();
check('PATCH đổi giờ trả 200 và lịch mới giữ ["Máy chiếu","Micro"]', moved.status === 200 && same(movedBody.booking.equipment, ['Máy chiếu', 'Micro']));
const afterMove = await getAll();
check('Lịch cũ đã hủy (không còn hiện), lịch mới có đủ thiết bị',
    !afterMove.some((b) => b.id === mine.id) && same(afterMove.find((b) => b.id === movedBody.booking.id)?.equipment, ['Máy chiếu', 'Micro']));

check('Các lịch có từ trước vẫn còn và giữ nguyên thiết bị',
    oldBookings.every((o) => afterMove.some((b) => b.id === o.id && same(b.equipment, o.equipment))));