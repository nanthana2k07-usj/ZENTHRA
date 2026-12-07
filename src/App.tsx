import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { LiveDryingView } from './components/dashboard/LiveDryingView';
import { NewBatchModal } from './components/batch/NewBatchModal';
import { BatchHistoryView } from './components/batch/BatchHistoryView';
import { PackagingView } from './components/packaging/PackagingView';
import { MyMachineView } from './components/machine/MyMachineView';
import { SystemDiagnosticsView } from './components/system/SystemDiagnosticsView';
import { SettingsView } from './components/settings/SettingsView';
import { SignInView } from './components/auth/SignInView';
import { CreateAccountView } from './components/auth/CreateAccountView';
import { RegisterMachineView } from './components/auth/RegisterMachineView';
import { SplashLoadingView } from './components/auth/SplashLoadingView';
import {
  LayoutDashboard,
  Flame,
  PlusCircle,
  History,
  Package,
  Cpu,
  Activity,
  Settings
} from 'lucide-react';

const MainContent: React.FC = () => {
  const { user, machine, activeTab, setActiveTab, t } = useApp();
  const [isLoading, setIsLoading] = useState(true);

  // Step 1: Starting Loading Page (Splash Screen)
  if (isLoading) {
    return <SplashLoadingView onComplete={() => setIsLoading(false)} />;
  }

  // Step 2: Sign In Page (if not authenticated)
  if (!user) {
    if (activeTab === 'create-account') {
      return <CreateAccountView />;
    }
    return <SignInView />;
  }

  // Step 2.5: Machine Registration (if signed in but no machine connected)
  if (activeTab === 'machine-registration' || !machine) {
    return <RegisterMachineView />;
  }

  // Step 3: Main Dashboard Page & Navigation Router
  const navItems = [
    { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { id: 'live-drying', label: t('navLiveDrying'), icon: Flame },
    { id: 'new-batch', label: t('navNewBatch'), icon: PlusCircle },
    { id: 'history', label: t('navHistory'), icon: History },
    { id: 'packaging', label: t('navPackaging'), icon: Package },
    { id: 'machine', label: t('navMachine'), icon: Cpu },
    { id: 'diagnostics', label: t('navDiagnostics'), icon: Activity },
    { id: 'settings', label: t('navSettings'), icon: Settings },
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
      case 'live-drying':
        return <LiveDryingView />;
      case 'new-batch':
        return <NewBatchModal />;
      case 'history':
        return <BatchHistoryView />;
      case 'packaging':
        return <PackagingView />;
      case 'machine':
        return <MyMachineView />;
      case 'diagnostics':
        return <SystemDiagnosticsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <LiveDryingView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <Header />

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* App Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 px-2 py-1.5 flex justify-around items-center z-50 shadow-lg">
        {navItems.slice(0, 5).map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id || (item.id === 'dashboard' && activeTab === 'live-drying');
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors ${
                isActive ? 'text-emerald-400 bg-slate-800' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-[60px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

export default App;
