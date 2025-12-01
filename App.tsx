import React, { useState } from 'react';
import { ViewState } from './types';
import { Sidebar } from './components/Sidebar';
import { Billing } from './components/Billing';
import { MenuManager } from './components/MenuManager';
import { SalesReport } from './components/SalesReport';
import { Settings } from './components/Settings';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('billing');

  const renderContent = () => {
    switch (currentView) {
      case 'billing':
        return <Billing />;
      case 'menu':
        return <MenuManager />;
      case 'sales':
        return <SalesReport />;
      case 'settings':
        return <Settings settings={{
            name: '', address: '', phone: '', gstEnabled: false, gstRate: 0, testPrinterEnabled: false
        }} onSave={() => window.location.reload()} />; 
      default:
        return <Billing />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Navigation (Sidebar on Desktop, Bottom Tabs on Mobile) */}
      <Sidebar 
        currentView={currentView} 
        onNavigate={setCurrentView} 
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden lg:ml-64 transition-all">
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-gray-100 pb-32 lg:pb-0">
           {/* Mobile Top Branding (Optional, simplistic) */}
           <div className="lg:hidden h-14 bg-white border-b flex items-center justify-center font-bold text-slate-800 shadow-sm sticky top-0 z-20">
              RestoBill <span className="text-blue-600 ml-1">Pro</span>
           </div>
           
           <div className="h-full">
              {renderContent()}
           </div>
        </main>
      </div>
    </div>
  );
}