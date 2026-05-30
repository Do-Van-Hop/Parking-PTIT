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
    <div className="max-w-xl mx-auto">

      {/* Page header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-7 h-7 rounded-lg bg-ptit-red flex items-center justify-center flex-shrink-0">
            <Car size={14} className="text-white" strokeWidth={2} />
          </div>
          <h1 className="text-xl font-bold text-gray-800">Check-in phương tiện</h1>
        </div>
        <p className="text-sm text-gray-400 ml-9.5">Nhập thông tin để ghi nhận xe vào bãi</p>
      </div>

      {/* Form card */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

        {/* Slot availability banner */}
        <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-700">
              {slots.length} slot trống đang sẵn sàng
            </span>
          </div>
          {preselectedSlotName && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">
              Đã chọn: {preselectedSlotName}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Plate number */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Biển số xe <span className="text-ptit-red">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center pointer-events-none">
                <Car size={15} className="text-gray-400" strokeWidth={1.75} />
              </div>
              <input
                type="text"
                name="plate_number"
                value={formData.plate_number}
                onChange={handleChange}
                placeholder="VD: 30A-12345"
                autoComplete="off"
                className="
                  w-full pl-14 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50
                  text-sm font-semibold text-gray-800 tracking-wider placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-300
                  focus:outline-none focus:ring-2 focus:ring-ptit-red/20 focus:border-ptit-red focus:bg-white
                  transition-all duration-150
                "
                required
              />
            </div>
          </div>

          {/* Owner name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Tên chủ xe
              <span className="ml-1.5 text-[10px] font-medium text-gray-300 normal-case tracking-normal">không bắt buộc</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center pointer-events-none">
                <User size={15} className="text-gray-400" strokeWidth={1.75} />
              </div>
              <input
                type="text"
                name="owner_name"
                value={formData.owner_name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                className="
                  w-full pl-14 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50
                  text-sm text-gray-700 placeholder:text-gray-300
                  focus:outline-none focus:ring-2 focus:ring-ptit-red/20 focus:border-ptit-red focus:bg-white
                  transition-all duration-150
                "
              />
            </div>
          </div>

          {/* Slot select */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Chọn slot <span className="text-ptit-red">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center pointer-events-none">
                <MapPin size={15} className="text-gray-400" strokeWidth={1.75} />
              </div>
              <select
                name="slot_id"
                value={formData.slot_id}
                onChange={handleChange}
                className="
                  w-full pl-14 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50
                  text-sm text-gray-700 appearance-none
                  focus:outline-none focus:ring-2 focus:ring-ptit-red/20 focus:border-ptit-red focus:bg-white
                  transition-all duration-150
                "
                required
              >
                <option value="">Chọn slot trống...</option>
                {slots.map(slot => (
                  <option key={slot.id} value={slot.id}>
                    {slot.slot_name} — {slot.floor}
                  </option>
                ))}
              </select>
              {/* Custom chevron */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100 pt-1" />

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || slots.length === 0}
            className="
              w-full flex items-center justify-center gap-2.5
              py-3.5 rounded-xl font-semibold text-sm
              bg-ptit-red text-white
              hover:bg-red-700 active:scale-[.98]
              disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
              transition-all duration-150
            "
          >
            {submitting ? (
              <>
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Đang xử lý...
              </>
            ) : (
              <>
                <Car size={16} strokeWidth={2} />
                Check-in
              </>
            )}
          </button>

          {slots.length === 0 && (
            <p className="text-center text-xs text-amber-600 font-medium bg-amber-50 py-2.5 rounded-lg border border-amber-100">
              Hiện không có slot trống trong bãi
            </p>
          )}

        </form>
      </div>
    </div>
  );
};

export default CheckIn;