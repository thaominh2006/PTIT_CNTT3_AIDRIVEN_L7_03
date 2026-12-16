// Kiểm task 5 (hồi quy phía API): các chức năng cũ vẫn chạy sau khi thêm thiết bị.
// Cần chạy server (npm run server) trước. Mỗi lần chạy dùng ngày ngẫu nhiên để không đụng lịch đã có.
const API = 'http://localhost:5191/api';
const json = { 'content-type': 'application/json' };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const call = (path, method = 'GET', body) =>
    fetch(`${API}${path}`, { method, headers: json, body: body ? JSON.stringify(body) : undefined });
const listNam = async () => (await call('/bookings?owner=Nam')).json();

let fail = 0;
const check = (name, ok) => {
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}`);
    if (!ok) fail++;
};

const date = new Date(Date.now() + (30 + Math.floor(Math.random() * 300)) * 86400000).toISOString().slice(0, 10);
const tag = `Hồi quy ${Date.now()}`;
const slot = (startTime, endTime, extra = {}) => ({ roomId: 1, owner: 'Nam', title: `${tag} ${startTime}`, date, startTime, endTime, ...extra });

const rooms = await (await call('/rooms')).json();
check('Danh sách phòng vẫn trả về (từ 3 phòng trở lên)', Array.isArray(rooms) && rooms.length >= 3);

const a = await call('/bookings', 'POST', slot('09:00', '10:00'));
check('Client cũ (không gửi equipment) vẫn đặt được: 201', a.status === 201);
const lichA = (await listNam()).find((b) => b.title === `${tag} 09:00`);
check('Lịch đó có equipment là []', lichA && same(lichA.equipment, []));

const clash = await call('/bookings', 'POST', slot('09:30', '10:30'));
check('Đặt trùng giờ cùng phòng bị từ chối: 409', clash.status === 409);
const missing = await call('/bookings', 'POST', { roomId: 1, owner: 'Nam', date, startTime: '13:00', endTime: '14:00' });
check('Thiếu nội dung bị từ chối: 400', missing.status === 400);

const b = await call('/bookings', 'POST', slot('11:00', '12:00', { equipment: ['Bảng trắng'] }));
check('Đặt lịch thứ hai có thiết bị: 201', b.status === 201);
const lichB = (await listNam()).find((x) => x.title === `${tag} 11:00`);
const clashMove = await call(`/bookings/${lichB.id}/reschedule`, 'PATCH', { startTime: '09:30', endTime: '11:30' });
check('Đổi giờ vào giờ trùng bị từ chối: 409', clashMove.status === 409);
check('Sau khi bị từ chối, lịch cũ vẫn còn nguyên giờ và thiết bị',
    (await listNam()).some((x) => x.id === lichB.id && x.startTime === '11:00' && same(x.equipment, ['Bảng trắng'])));

const cancel = await call(`/bookings/${lichA.id}/cancel`, 'PATCH');
check('Hủy lịch: 200', cancel.status === 200);
check('Lịch đã hủy không còn hiện', !(await listNam()).some((x) => x.id === lichA.id));
const cancelAgain = await call(`/bookings/${lichA.id}/cancel`, 'PATCH');
check('Hủy lần hai: 404', cancelAgain.status === 404);
const reuse = await call('/bookings', 'POST', slot('09:00', '10:00'));
check('Lịch đã hủy không giữ chỗ: đặt lại đúng giờ đó được (201)', reuse.status === 201);

process.exit(fail ? 1 : 0);