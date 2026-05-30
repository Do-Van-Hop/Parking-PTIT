import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color?: 'red' | 'green' | 'blue' | 'yellow';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color = 'red' }) => {
  const bgColor = {
    red: 'bg-red-50',
    green: 'bg-green-50',
    blue: 'bg-blue-50',
    yellow: 'bg-yellow-50',
  }[color];

  const textColor = {
    red: 'text-ptit-red',
    green: 'text-green-600',
    blue: 'text-blue-600',
    yellow: 'text-yellow-600',
  }[color];

  return (
    <div className="card flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
      <div className={`${bgColor} p-3 rounded-full`}>
        <Icon size={28} className={textColor} />
      </div>
    </div>
  );
};

export default StatCard;