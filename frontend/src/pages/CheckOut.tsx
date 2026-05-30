import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import VehicleTable from '../components/VehicleTable';

interface ActiveVehicle {
  log_id: number;
  plate_number: string;
  owner_name: string | null;
  slot_name: string;
  slot_id: number;
  checkin_time: string;
}

const CheckOut: React.FC = () => {
  const [activeVehicles, setActiveVehicles] = useState<ActiveVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchActiveVehicles();
  }, []);

  const fetchActiveVehicles = async () => {
    try {
      const res = await api.get('/vehicles/active');
      setActiveVehicles(res.data);
    } catch (err) {
      toast.error('Không thể tải danh sách xe');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (logId: number, plateNumber: string) => {
    try {
      await api.post(`/checkout/${logId}`);
      toast.success(`Xe ${plateNumber} đã check-out thành công`);
      fetchActiveVehicles();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Check-out thất bại');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Check-out phương tiện</h1>
      <div className="card">
        {activeVehicles.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Hiện không có xe nào trong bãi</p>
        ) : (
          <VehicleTable vehicles={activeVehicles} type="active" onCheckout={handleCheckout} />
        )}
      </div>
    </div>
  );
};

export default CheckOut;