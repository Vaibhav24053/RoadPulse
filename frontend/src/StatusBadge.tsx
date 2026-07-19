import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const getStyles = (st: string) => {
    switch (st.toLowerCase()) {
      case 'open':
        return 'bg-red-900/30 text-red-400 border border-red-700';
      case 'in_progress':
        return 'bg-orange-900/30 text-orange-400 border border-orange-700';
      case 'resolved':
        return 'bg-green-900/30 text-green-400 border border-green-700';
      case 'escalated':
        return 'bg-red-950/40 text-red-300 border border-red-800';
      default:
        return 'bg-gray-800 text-gray-300 border border-gray-700';
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const formatStatus = (st: string) => {
    return st
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <span className={`inline-flex items-center font-medium rounded-full ${sizeClasses[size]} ${getStyles(status)}`}>
      {formatStatus(status)}
    </span>
  );
}
