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

const ThCell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
    {children}
  </th>
);

const TdCell: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <td className={`px-4 py-3.5 whitespace-nowrap text-sm text-gray-600 ${className}`}>
    {children}
  </td>
);

const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-14 text-gray-400">
    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
      </svg>
    </div>
    <p className="text-sm font-medium">Không có dữ liệu phương tiện</p>
  </div>
);

const PlateBadge: React.FC<{ plate: string }> = ({ plate }) => (
  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-bold tracking-wider font-mono border border-gray-200">
    {plate}
  </span>
);

const SlotBadge: React.FC<{ slot: string }> = ({ slot }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
    {slot}
  </span>
);

const DurationBadge: React.FC<{ minutes: number | null }> = ({ minutes }) => {
  if (!minutes) return <span className="text-gray-300">—</span>;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const label = h > 0 ? `${h}g ${m}p` : `${m} phút`;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-100">
      {label}
    </span>
  );
};

const VehicleTable: React.FC<VehicleTableProps> = ({ vehicles, type, onCheckout }) => {
  if (!vehicles.length) return <EmptyState />;

  const tableClass = "min-w-full";
  const theadClass = "border-b border-gray-100";
  const tbodyClass = "divide-y divide-gray-50";
  const trClass = "hover:bg-gray-50/60 transition-colors duration-100";

  if (type === 'active') {
    const activeVehicles = vehicles as ActiveVehicle[];
    return (
      <div className="overflow-x-auto rounded-xl">
        <table className={tableClass}>
          <thead className={theadClass}>
            <tr>
              <ThCell>Biển số</ThCell>
              <ThCell>Chủ xe</ThCell>
              <ThCell>Slot</ThCell>
              <ThCell>Vào lúc</ThCell>
            </tr>
          </thead>
          <tbody className={tbodyClass}>
            {activeVehicles.map((v) => (
              <tr key={v.log_id} className={trClass}>
                <TdCell><PlateBadge plate={v.plate_number} /></TdCell>
                <TdCell className="font-medium text-gray-700">{v.owner_name || <span className="text-gray-300">—</span>}</TdCell>
                <TdCell><SlotBadge slot={v.slot_name} /></TdCell>
                <TdCell className="text-gray-400 text-xs">{new Date(v.checkin_time).toLocaleString('vi-VN')}</TdCell>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const historyVehicles = vehicles as HistoryVehicle[];
  return (
    <div className="overflow-x-auto rounded-xl">
      <table className={tableClass}>
        <thead className={theadClass}>
          <tr>
            <ThCell>Biển số</ThCell>
            <ThCell>Chủ xe</ThCell>
            <ThCell>Slot</ThCell>
            <ThCell>Vào lúc</ThCell>
            <ThCell>Ra lúc</ThCell>
            <ThCell>Thời gian đỗ</ThCell>
          </tr>
        </thead>
        <tbody className={tbodyClass}>
          {historyVehicles.map((v) => (
            <tr key={v.id} className={trClass}>
              <TdCell><PlateBadge plate={v.plate_number} /></TdCell>
              <TdCell className="font-medium text-gray-700">{v.owner_name || <span className="text-gray-300">—</span>}</TdCell>
              <TdCell><SlotBadge slot={v.slot_name} /></TdCell>
              <TdCell className="text-gray-400 text-xs">{new Date(v.checkin_time).toLocaleString('vi-VN')}</TdCell>
              <TdCell className="text-gray-400 text-xs">
                {v.checkout_time ? new Date(v.checkout_time).toLocaleString('vi-VN') : <span className="text-gray-300">—</span>}
              </TdCell>
              <TdCell><DurationBadge minutes={v.duration_minutes} /></TdCell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VehicleTable;