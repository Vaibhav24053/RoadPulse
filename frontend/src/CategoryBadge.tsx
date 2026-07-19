import React from 'react';
import { AlertCircle, Droplet, Zap, AlertTriangle, Ban } from 'lucide-react';

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 20,
  };

  const paddings = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-2.5',
  };

  const getIconAndColor = (cat: string) => {
    const cat_lower = cat.toLowerCase();
    switch (cat_lower) {
      case 'pothole':
        return {
          icon: <AlertCircle size={iconSizes[size]} />,
          bg: 'bg-gray-700',
          text: 'text-gray-200',
        };
      case 'waterlogging':
        return {
          icon: <Droplet size={iconSizes[size]} />,
          bg: 'bg-blue-700',
          text: 'text-blue-100',
        };
      case 'accident':
        return {
          icon: <AlertTriangle size={iconSizes[size]} />,
          bg: 'bg-red-700',
          text: 'text-red-100',
        };
      case 'signal_failure':
        return {
          icon: <Zap size={iconSizes[size]} />,
          bg: 'bg-yellow-700',
          text: 'text-yellow-100',
        };
      case 'blocked_road':
        return {
          icon: <Ban size={iconSizes[size]} />,
          bg: 'bg-orange-700',
          text: 'text-orange-100',
        };
      default:
        return {
          icon: <AlertCircle size={iconSizes[size]} />,
          bg: 'bg-gray-700',
          text: 'text-gray-200',
        };
    }
  };

  const { icon, bg, text } = getIconAndColor(category);

  return (
    <div className={`inline-flex items-center justify-center rounded-full ${paddings[size]} ${bg}`}>
      <span className={text}>{icon}</span>
    </div>
  );
}
