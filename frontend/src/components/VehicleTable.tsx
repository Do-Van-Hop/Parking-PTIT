import React from 'react';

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

interface VehicleTableProps {
  vehicles: ActiveVehicle[] | HistoryVehicle[];
  type: 'active' | 'history';
  onCheckout?: (logId: number, plateNumber: string) => void;
}

const VehicleTable: React.FC<VehicleTableProps> = ({ vehicles, type, onCheckout }) => {
  if (!vehicles.length) {
    return <div className="text-center py-8 text-gray-500">Không có dữ liệu phương tiện</div>;
  }

  if (type === 'active') {
    const activeVehicles = vehicles as ActiveVehicle[];
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Biển số</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chủ xe</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Slot</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vào lúc</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {activeVehicles.map((v) => (
              <tr key={v.log_id}>
                <td className="px-6 py-4 whitespace-nowrap font-medium">{v.plate_number}</td>
                <td className="px-6 py-4 whitespace-nowrap">{v.owner_name || '—'}</td>
                <td className="px-6 py-4 whitespace-nowrap">{v.slot_name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{new Date(v.checkin_time).toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => onCheckout && onCheckout(v.log_id, v.plate_number)}
                    className="bg-ptit-red text-white px-3 py-1 rounded text-sm hover:bg-ptit-darkRed"
                  >
                    Check out
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const historyVehicles = vehicles as HistoryVehicle[];
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Biển số</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chủ xe</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Slot</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vào lúc</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ra lúc</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thời gian đỗ</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {historyVehicles.map((v) => (
            <tr key={v.id}>
              <td className="px-6 py-4 whitespace-nowrap font-medium">{v.plate_number}</td>
              <td className="px-6 py-4 whitespace-nowrap">{v.owner_name || '—'}</td>
              <td className="px-6 py-4 whitespace-nowrap">{v.slot_name}</td>
              <td className="px-6 py-4 whitespace-nowrap">{new Date(v.checkin_time).toLocaleString()}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                {v.checkout_time ? new Date(v.checkout_time).toLocaleString() : '—'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {v.duration_minutes ? `${v.duration_minutes} phút` : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VehicleTable;