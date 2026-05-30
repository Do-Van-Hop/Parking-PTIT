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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Sơ đồ bãi đỗ xe</h1>
        <span className="text-sm text-gray-500">
          {isAdmin ? 'Admin: Click để toggle trạng thái' : 'Guard: Click slot trống để check-in'}
        </span>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Tầng 1 (Ground)</h2>
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
          {groundSlots.map(slot => (
            <SlotBadge key={slot.id} slot={slot} onClick={() => handleSlotClick(slot)} interactive />
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Tầng 2 (Floor 2)</h2>
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
          {floor2Slots.map(slot => (
            <SlotBadge key={slot.id} slot={slot} onClick={() => handleSlotClick(slot)} interactive />
          ))}
        </div>
      </div>
      <div className="flex gap-4 justify-center text-sm">
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 rounded"></div><span>Trống</span></div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-500 rounded"></div><span>Có xe</span></div>
      </div>
    </div>
  );
};

export default SlotMap;