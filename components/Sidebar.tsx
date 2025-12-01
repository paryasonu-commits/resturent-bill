import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, Utensils, FileBarChart, Settings } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const menuItems = [
    { id: 'billing', label: 'Billing', icon: LayoutDashboard },
    { id: 'menu', label: 'Menu', icon: Utensils },
    { id: 'sales', label: 'Report', icon: FileBarChart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* =======================
          DESKTOP SIDEBAR 
          (Hidden on small screens)
         ======================= */}
      <div className="hidden lg:flex flex-col w-64 bg-slate-800 text-white h-screen fixed left-0 top-0 z-30">
        <div className="h-16 flex items-center px-6 border-b border-slate-700 font-bold text-xl tracking-wide shadow-sm bg-slate-900">
            RestoBill <span className="text-blue-400 ml-1">Pro</span>
        </div>
        
        <nav className="p-4 space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id as ViewState)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md translate-x-1' 
                    : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-700 bg-slate-900">
             <div className="text-xs text-slate-500 text-center">
                v1.3.0 Mobile Pro
            </div>
        </div>
      </div>

      {/* =======================
          MOBILE BOTTOM NAV 
          (Hidden on large screens)
         ======================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-between items-center px-6 py-2 h-[72px] z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]" style={{paddingBottom: 'env(safe-area-inset-bottom)'}}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as ViewState)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <div className={`p-1 rounded-full transition-all ${isActive ? 'bg-blue-50' : ''}`}>
                 <Icon size={isActive ? 24 : 22} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
};