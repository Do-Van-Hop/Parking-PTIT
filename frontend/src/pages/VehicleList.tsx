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

interface HistoryVehicle {
  id: number;
  plate_number: string;
  owner_name: string | null;
  slot_name: string;
  checkin_time: string;
  checkout_time: string | null;
  duration_minutes: number | null;
}

const VehicleList: React.FC = () => {
  const [activeVehicles, setActiveVehicles] = useState<ActiveVehicle[]>([]);
  const [history, setHistory] = useState<HistoryVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [activeRes, historyRes] = await Promise.all([
        api.get('/vehicles/active'),
        api.get('/vehicles/history'),
      ]);
      setActiveVehicles(activeRes.data);
      setHistory(historyRes.data);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Danh sách phương tiện</h1>
      <div className="border-b border-gray-200">
        <nav className="flex gap-4">
          <button
            className={`pb-2 px-1 text-sm font-medium transition-colors ${
              activeTab === 'active'
                ? 'border-b-2 border-ptit-red text-ptit-red'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('active')}
          >
            Xe đang trong bãi ({activeVehicles.length})
          </button>
          <button
            className={`pb-2 px-1 text-sm font-medium transition-colors ${
              activeTab === 'history'
                ? 'border-b-2 border-ptit-red text-ptit-red'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('history')}
          >
            Lịch sử hôm nay ({history.length})
          </button>
        </nav>
      </div>
      <div className="card">
        <VehicleTable
          vehicles={activeTab === 'active' ? activeVehicles : history}
          type={activeTab}
        />
      </div>
    </div>
  );
};

export default VehicleList;