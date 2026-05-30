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
      className={`
        w-full aspect-square rounded-lg font-medium text-sm transition-all
        ${isAvailable 
          ? 'bg-green-500 hover:bg-green-600 text-white cursor-pointer' 
          : 'bg-red-500 text-white cursor-not-allowed opacity-80'
        }
        ${interactive ? 'shadow-sm' : ''}
      `}
    >
      {slot.slot_name}
    </button>
  );
};

export default SlotBadge;