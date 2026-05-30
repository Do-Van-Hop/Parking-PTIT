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
    <div className="min-h-screen bg-gray-50 font-['Be_Vietnam_Pro',sans-serif]">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: '#D51C39' }}
          >
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0z" />
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 .001M13 16H9m4 0h3m2 0h1v-4.586a1 1 0 00-.293-.707l-3.414-3.414A1 1 0 0014.586 7H13" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">Danh sách phương tiện</h1>
            <p className="text-xs text-gray-400 mt-0.5">Quản lý xe đang đỗ và lịch sử hôm nay</p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="px-6 pt-5 pb-1">
        <div className="grid grid-cols-2 gap-3 max-w-xs">
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 text-center shadow-sm">
            <p className="text-2xl font-bold" style={{ color: '#D51C39' }}>{activeVehicles.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">Đang trong bãi</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-700">{history.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">Lịch sử hôm nay</p>
          </div>
        </div>
      </div>

      {/* Tab bar + Table card */}
      <div className="px-6 py-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab('active')}
              className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors focus:outline-none ${
                activeTab === 'active'
                  ? 'text-gray-900'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {/* Active indicator dot */}
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  activeTab === 'active' ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
              Xe đang trong bãi
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  activeTab === 'active'
                    ? 'text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
                style={activeTab === 'active' ? { backgroundColor: '#D51C39' } : {}}
              >
                {activeVehicles.length}
              </span>
              {/* Bottom border accent */}
              {activeTab === 'active' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: '#D51C39' }}
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors focus:outline-none ${
                activeTab === 'history'
                  ? 'text-gray-900'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  activeTab === 'history' ? 'bg-blue-400' : 'bg-gray-200'
                }`}
              />
              Lịch sử hôm nay
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  activeTab === 'history'
                    ? 'text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
                style={activeTab === 'history' ? { backgroundColor: '#760031' } : {}}
              >
                {history.length}
              </span>
              {activeTab === 'history' && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: '#760031' }}
                />
              )}
            </button>
          </div>

          {/* Table */}
          <div className="p-0">
            <VehicleTable
              vehicles={activeTab === 'active' ? activeVehicles : history}
              type={activeTab}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleList;