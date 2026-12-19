import React from 'react';
import { Home, BarChart3, Target, User } from 'lucide-react';
import { TabId } from '../types/health';

interface BottomDockProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const ITEMS: { id: TabId; label: string; Icon: React.FC<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'beranda', label: 'Beranda', Icon: Home },
  { id: 'statistik', label: 'Statistik', Icon: BarChart3 },
  { id: 'target', label: 'Target', Icon: Target },
  { id: 'profil', label: 'Profil', Icon: User },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onChange }) => {
  return (
    <nav className="bottom-dock-wrap" aria-label="Navigasi utama">
      <div className="bottom-dock">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`dock-item ${isActive ? 'active' : ''}`}
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={21} strokeWidth={isActive ? 2.3 : 1.8} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
