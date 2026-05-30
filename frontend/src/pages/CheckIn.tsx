import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { Car, User, MapPin } from 'lucide-react';

interface Slot {
  id: number;
  slot_name: string;
  status: 'available' | 'occupied';
  floor: string;
}

const CheckIn: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preselectedSlotId = searchParams.get('slotId');
  const preselectedSlotName = searchParams.get('slotName');

  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    plate_number: '',
    owner_name: '',
    slot_id: preselectedSlotId || '',
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchAvailableSlots();
  }, []);

  const fetchAvailableSlots = async () => {
    try {
      const res = await api.get('/slots');
      const available = res.data.filter((s: Slot) => s.status === 'available');
      setSlots(available);
      if (!preselectedSlotId && available.length > 0) {
        setFormData(prev => ({ ...prev, slot_id: available[0].id.toString() }));
      }
    } catch (err: any) {
      // Log the error for debugging and show a user-friendly message
      // eslint-disable-next-line no-console
      console.error(err);
      toast.error('Không thể tải danh sách slot');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.plate_number.trim()) {
      toast.error('Vui lòng nhập biển số xe');
      return;
    }
    if (!formData.slot_id) {
      toast.error('Vui lòng chọn slot');
      return;
    }

    setSubmitting(true);
    toast.loading('Barrier Opening...', { duration: 1500 });

    try {
      await api.post('/checkin', {
        plate_number: formData.plate_number.toUpperCase(),
        owner_name: formData.owner_name || null,
        slot_id: parseInt(formData.slot_id),
      });
      toast.success('Vehicle Checked In!');
      setFormData({
        plate_number: '',
        owner_name: '',
        slot_id: slots[0]?.id.toString() || '',
      });
      fetchAvailableSlots();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Check-in thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Check-in phương tiện</h1>
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Biển số xe *</label>
            <div className="relative">
              <Car className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                name="plate_number"
                value={formData.plate_number}
                onChange={handleChange}
                placeholder="VD: 30A-12345"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-ptit-red focus:border-ptit-red"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên chủ xe (không bắt buộc)</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                name="owner_name"
                value={formData.owner_name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-ptit-red focus:border-ptit-red"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Chọn slot *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <select
                name="slot_id"
                value={formData.slot_id}
                onChange={handleChange}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-ptit-red focus:border-ptit-red"
                required
              >
                <option value="">Chọn slot trống</option>
                {slots.map(slot => (
                  <option key={slot.id} value={slot.id}>{slot.slot_name} - {slot.floor}</option>
                ))}
              </select>
            </div>
            {preselectedSlotName && (
              <p className="text-xs text-green-600 mt-1">Đã chọn sẵn slot {preselectedSlotName}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting || slots.length === 0}
            className="w-full btn-primary py-3 text-lg"
          >
            {submitting ? 'Đang xử lý...' : 'Check-in'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckIn;