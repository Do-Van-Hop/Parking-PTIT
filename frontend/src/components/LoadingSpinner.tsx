import React from 'react';

interface LoadingSpinnerProps {
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ fullScreen = false }) => {
  const spinner = (
    <div className="flex justify-center items-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ptit-red"></div>
    </div>
  );
  if (fullScreen) {
    return <div className="h-screen w-full flex items-center justify-center">{spinner}</div>;
  }
  return spinner;
};

export default LoadingSpinner;