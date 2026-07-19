import React from 'react';
import { ReportCategory } from './types';

interface CategorySelectorProps {
  selected: ReportCategory | null;
  onChange: (category: ReportCategory) => void;
}

const CATEGORIES: { value: ReportCategory; icon: string; label: string }[] = [
  { value: 'pothole', icon: '🕳️', label: 'Pothole' },
  { value: 'waterlogging', icon: '💧', label: 'Waterlogging' },
  { value: 'accident', icon: '⚠️', label: 'Accident' },
  { value: 'signal_failure', icon: '🚦', label: 'Signal Failure' },
  { value: 'blocked_road', icon: '🚧', label: 'Blocked Road' },
];

const categoryStyles = `
.category-selector {
  margin-bottom: 28px;
}

.category-label {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
  gap: 10px;
}

.category-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px 12px;
  background-color: var(--bg-secondary);
  border: 2px solid var(--border);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 100px;
}

.category-btn:hover {
  border-color: var(--accent);
  background-color: var(--bg-tertiary);
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.2);
  transform: translateY(-2px);
}

.category-btn.active {
  background-color: var(--accent);
  border-color: var(--accent);
  color: #000;
}

.category-btn.active .category-icon,
.category-btn.active .category-text {
  color: #000;
}

.category-icon {
  font-size: 32px;
  margin-bottom: 8px;
  display: block;
  line-height: 1;
}

.category-text {
  font-size: 12px;
  font-weight: 500;
  text-align: center;
  color: var(--text-secondary);
  transition: color 0.3s ease;
}

@media (max-width: 600px) {
  .category-grid {
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: 8px;
  }

  .category-btn {
    padding: 12px 8px;
    min-height: 90px;
  }

  .category-icon {
    font-size: 28px;
  }

  .category-text {
    font-size: 11px;
  }
}
`;

export const CategorySelector: React.FC<CategorySelectorProps> = ({ selected, onChange }) => {
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = categoryStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="category-selector">
      <label className="category-label">Report Type *</label>
      <div className="category-grid">
        {CATEGORIES.map((category) => (
          <button
            key={category.value}
            className={`category-btn ${selected === category.value ? 'active' : ''}`}
            onClick={() => onChange(category.value)}
            type="button"
            aria-pressed={selected === category.value}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-text">{category.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
