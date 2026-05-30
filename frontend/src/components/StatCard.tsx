import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color?: 'red' | 'green' | 'blue' | 'yellow';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color = 'red' }) => {
  const iconBg = {
    red:    'bg-red-50',
    green:  'bg-emerald-50',
    blue:   'bg-blue-50',
    yellow: 'bg-amber-50',
  }[color];

  const iconColor = {
    red:    'text-ptit-red',
    green:  'text-emerald-600',
    blue:   'text-blue-600',
    yellow: 'text-amber-600',
  }[color];

  const accentBar = {
    red:    'bg-ptit-red',
    green:  'bg-emerald-500',
    blue:   'bg-blue-500',
    yellow: 'bg-amber-500',
  }[color];

  return (
    <div className="relative bg-white rounded-2xl border border-gray-100 p-5 overflow-hidden
                    hover:shadow-sm transition-shadow duration-200">

      {/* Accent bar top-left */}
      <span className={`absolute top-0 left-5 w-10 h-0.5 rounded-b-full ${accentBar}`} />

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1.5 leading-none tabular-nums">
            {value.toLocaleString()}
          </p>
        </div>

        <div className={`${iconBg} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}>
          <Icon size={22} className={iconColor} strokeWidth={1.75} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;