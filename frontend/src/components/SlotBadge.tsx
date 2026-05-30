import React from 'react';

interface Slot {
  id: number;
  slot_name: string;
  status: 'available' | 'occupied';
  floor: string;
}

interface SlotBadgeProps {
  slot: Slot;
  onClick?: () => void;
  interactive?: boolean;
}

const SlotBadge: React.FC<SlotBadgeProps> = ({ slot, onClick, interactive = false }) => {
  const isAvailable = slot.status === 'available';

  return (
    <button
      onClick={interactive ? onClick : undefined}
      disabled={!interactive && !isAvailable}
      title={`${slot.slot_name} — ${isAvailable ? 'Còn trống' : 'Đã có xe'}`}
      className={`
        relative w-[94px] h-[33px] rounded-xl text-xs font-semibold
        transition-all duration-200 select-none outline-none
        focus-visible:ring-2 focus-visible:ring-offset-1
        ${isAvailable
          ? `bg-emerald-50 text-emerald-700 border border-emerald-200
            ${interactive
              ? 'hover:bg-emerald-500 hover:text-white hover:border-emerald-500 hover:scale-105 active:scale-95 cursor-pointer focus-visible:ring-emerald-400'
              : 'cursor-default'
            }`
          : `bg-red-50 text-red-400 border border-red-200 cursor-not-allowed opacity-70`
        }
      `}
    >
      {/* Status dot */}
      <span
        className={`
          absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full
          ${isAvailable ? 'bg-emerald-400' : 'bg-red-400'}
        `}
      />

      {/* Slot name */}
      <span className="flex items-center justify-center w-full h-full leading-none">
        {slot.slot_name}
      </span>
    </button>
  );
};

export default SlotBadge;