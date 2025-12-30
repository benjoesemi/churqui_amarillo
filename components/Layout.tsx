import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, WalletCards, Sprout, BrainCircuit, PlusCircle, Landmark } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => setView(view)}
      className={`flex flex-col items-center justify-center w-full py-2 ${
        currentView === view || (currentView === 'PROJECT_DETAIL' && view === 'PROJECTS')
          ? 'text-green-600'
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <Icon size={20} strokeWidth={currentView === view ? 2.5 : 2} />
      <span className="text-[10px] mt-1 font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto shadow-2xl overflow-hidden relative border-x border-gray-200">
      <main className="flex-1 overflow-y-auto no-scrollbar pb-20">
        {children}
      </main>

      {/* Floating Add Button for quick access */}
      <div className="absolute bottom-20 right-4">
         <button 
           onClick={() => setView('TRANSACTIONS')}
           className="bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 transition-colors"
         >
           <PlusCircle size={28} />
         </button>
      </div>

      <nav className="absolute bottom-0 left-0 w-full bg-white border-t border-gray-200 px-2 pb-safe-area">
        <div className="flex justify-between items-center h-16">
          <NavItem view="DASHBOARD" icon={LayoutDashboard} label="Inicio" />
          <NavItem view="PROJECTS" icon={Sprout} label="Cultivos" />
          <NavItem view="TRANSACTIONS" icon={WalletCards} label="Gastos" />
          <NavItem view="DEBTS" icon={Landmark} label="Deudas" />
          <NavItem view="AI_ADVISOR" icon={BrainCircuit} label="Asesor" />
        </div>
      </nav>
    </div>
  );
};