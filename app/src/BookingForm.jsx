import { useEffect, useState } from 'react';

// Thứ tự thiết bị theo spec; dùng chung cho ô đánh dấu và dữ liệu gửi lên.
const EQUIPMENT_OPTIONS = ['Máy chiếu', 'Micro', 'Bảng trắng'];

const empty = { roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00' };

export default function BookingForm({ initialRoomId }) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({ ...empty, roomId: initialRoomId ? String(initialRoomId) : empty.roomId });
  const [equipment, setEquipment] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });

  const toggleEquipment = (item) => {
    setEquipment((current) => (current.includes(item) ? current.filter((name) => name !== item) : [...current, item]));
  };

  const submit = async (event) => {
    event.preventDefault();
    const selectedEquipment = EQUIPMENT_OPTIONS.filter((item) => equipment.includes(item));
    const response = await fetch('/api/bookings', { method: 'POST', body: JSON.stringify({ ...form, equipment: selectedEquipment }) });
    const result = await response.json();
    setMessage(response.ok ? 'Đã đặt phòng' : result.error);
  };

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label>Ngày <input type="date" {...field('date')} /></label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <fieldset>
        <legend>Thiết bị cần chuẩn bị</legend>
        {EQUIPMENT_OPTIONS.map((item) => (
          <label key={item}>
            <input type="checkbox" checked={equipment.includes(item)} onChange={() => toggleEquipment(item)} /> {item}
          </label>
        ))}
      </fieldset>
      <button>Đặt phòng</button>
      <p>{message}</p>
    </form>
  );
}