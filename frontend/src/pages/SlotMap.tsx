import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import SlotBadge from '../components/SlotBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

interface Slot {
  id: number;
  slot_name: string;
  status: 'available' | 'occupied';
  floor: string;
}

const SlotMap: React.FC = () => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      const res = await api.get('/slots');
      setSlots(res.data);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast.error('Không thể tải dữ liệu slot');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotClick = async (slot: Slot) => {
    if (isAdmin) {
      const newStatus = slot.status === 'available' ? 'occupied' : 'available';
      try {
        await api.patch(`/slots/${slot.id}/status`, { status: newStatus });
        toast.success(`Slot ${slot.slot_name} đã chuyển sang ${newStatus === 'available' ? 'trống' : 'có xe'}`);
        fetchSlots();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        toast.error('Cập nhật thất bại');
      }
    } else {
      if (slot.status === 'available') {
        navigate(`/checkin?slotId=${slot.id}&slotName=${slot.slot_name}`);
      } else {
        toast.error('Slot đã có xe, không thể check-in');
      }
    }
  };

  if (loading) return <LoadingSpinner />;

  const groundSlots = slots.filter(s => s.floor === 'Ground');
  const floor2Slots = slots.filter(s => s.floor === 'Floor 2');
  const availableCount = slots.filter(s => s.status === 'available').length;
  const occupiedCount = slots.filter(s => s.status === 'occupied').length;

  return (
    <div className="min-h-screen bg-gray-50 font-['Be_Vietnam_Pro',sans-serif]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Parking icon */}
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#D51C39' }}>
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm4 5h4a2 2 0 010 4H9V8zm0 4v4" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">Sơ đồ bãi đỗ xe</h1>
              <p className="text-xs text-gray-400 mt-0.5">
                {isAdmin ? 'Chế độ Admin — click slot để đổi trạng thái' : 'Chế độ Bảo vệ — click slot trống để check-in'}
              </p>
            </div>
          </div>

          {/* Role badge */}
          <span
            className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 rounded-full"
            style={isAdmin
              ? { backgroundColor: '#FEF3C7', color: '#92400E' }
              : { backgroundColor: '#DCFCE7', color: '#166534' }
            }
          >
            {isAdmin ? '⚙ Admin' : '🛡 Bảo vệ'}
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="px-6 pt-5 pb-1">
        <div className="grid grid-cols-3 gap-3 max-w-sm">
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-900">{slots.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">Tổng slot</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 text-center shadow-sm">
            <p className="text-2xl font-bold" style={{ color: '#16a34a' }}>{availableCount}</p>
            <p className="text-xs text-gray-400 mt-0.5">Còn trống</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 text-center shadow-sm">
            <p className="text-2xl font-bold" style={{ color: '#D51C39' }}>{occupiedCount}</p>
            <p className="text-xs text-gray-400 mt-0.5">Có xe</p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="px-6 py-5 space-y-5">

        {/* Ground Floor */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Floor header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-1 h-5 rounded-full" style={{ backgroundColor: '#D51C39' }} />
              <h2 className="text-base font-semibold text-gray-800">Tầng 1</h2>
              <span className="text-xs text-gray-400 font-normal">Ground Floor</span>
            </div>
            <span className="text-xs text-gray-400">
              {groundSlots.filter(s => s.status === 'available').length}/{groundSlots.length} trống
            </span>
          </div>

          {/* Occupancy bar */}
          <div className="px-5 pt-3 pb-1">
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${groundSlots.length ? (groundSlots.filter(s => s.status === 'occupied').length / groundSlots.length) * 100 : 0}%`,
                  backgroundColor: '#D51C39',
                }}
              />
            </div>
          </div>

          {/* Slot grid */}
          <div className="p-5">
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
              {groundSlots.map(slot => (
                <SlotBadge key={slot.id} slot={slot} onClick={() => handleSlotClick(slot)} interactive />
              ))}
            </div>
          </div>
        </div>

        {/* Floor 2 */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-1 h-5 rounded-full" style={{ backgroundColor: '#760031' }} />
              <h2 className="text-base font-semibold text-gray-800">Tầng 2</h2>
              <span className="text-xs text-gray-400 font-normal">Floor 2</span>
            </div>
            <span className="text-xs text-gray-400">
              {floor2Slots.filter(s => s.status === 'available').length}/{floor2Slots.length} trống
            </span>
          </div>

          <div className="px-5 pt-3 pb-1">
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${floor2Slots.length ? (floor2Slots.filter(s => s.status === 'occupied').length / floor2Slots.length) * 100 : 0}%`,
                  backgroundColor: '#760031',
                }}
              />
            </div>
          </div>

          <div className="p-5">
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
              {floor2Slots.map(slot => (
                <SlotBadge key={slot.id} slot={slot} onClick={() => handleSlotClick(slot)} interactive />
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 py-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md border-2 border-green-500 bg-green-50" />
            <span className="text-sm text-gray-500">Còn trống</span>
          </div>
          <div className="w-px h-4 bg-gray-200" />
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md border-2 bg-red-100" style={{ borderColor: '#D51C39' }} />
            <span className="text-sm text-gray-500">Có xe</span>
          </div>
          {isAdmin && (
            <>
              <div className="w-px h-4 bg-gray-200" />
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 012.828 2.828L11.828 15.828a4 4 0 01-1.414.914l-3 1 1-3a4 4 0 01.914-1.414z" />
                </svg>
                <span className="text-sm text-gray-400">Click để toggle</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SlotMap;