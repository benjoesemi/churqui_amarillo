import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { AgroProjectView } from './components/AgroProjectView';
import { DebtManager } from './components/DebtManager';
import { Transaction, Project, ViewState, ProjectFinancials, Debt, ActivityLog } from './types';
import { INITIAL_PROJECTS, INITIAL_TRANSACTIONS, INITIAL_DEBTS, INITIAL_ACTIVITIES } from './constants';
import { getFinancialAdvice } from './services/geminiService';
import { Sprout, ChevronRight, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('DASHBOARD');
  
  // State
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [debts, setDebts] = useState<Debt[]>(INITIAL_DEBTS);
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITIES);
  
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string>("");
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  const handleSaveTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const tx: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substr(2, 9),
    };
    setTransactions([tx, ...transactions]);
    setView('DASHBOARD');
  };

  const handleAddDebt = (newDebt: Omit<Debt, 'id'>) => {
    const d: Debt = {
      ...newDebt,
      id: Math.random().toString(36).substr(2, 9)
    };
    setDebts([...debts, d]);
  };

  const handleDeleteDebt = (id: string) => {
    setDebts(debts.filter(d => d.id !== id));
  };

  const handleAddActivity = (newActivity: Omit<ActivityLog, 'id'>) => {
    const act: ActivityLog = {
      ...newActivity,
      id: Math.random().toString(36).substr(2, 9)
    };
    setActivities([act, ...activities]);
  };

  const handleProjectSelect = (projectId: string) => {
    setSelectedProjectId(projectId);
    setView('PROJECT_DETAIL');
  };

  // Helper to fetch advice when entering AI view
  useEffect(() => {
    if (view === 'AI_ADVISOR' && !aiAdvice) {
      setLoadingAdvice(true);
      // Construct financials map for AI
      const financialsMap: Record<string, ProjectFinancials> = {};
      // Simplistic dummy calculation for AI context (doesn't need perfect precision)
      // In a real app, refactor the calc logic from AgroProjectView to a shared utility
      getFinancialAdvice(transactions, projects, financialsMap)
        .then(setAiAdvice)
        .finally(() => setLoadingAdvice(false));
    }
  }, [view, aiAdvice, transactions, projects]);

  const renderContent = () => {
    switch (view) {
      case 'DASHBOARD':
        return <Dashboard transactions={transactions} projects={projects} />;
      
      case 'TRANSACTIONS':
        return <TransactionForm onSave={handleSaveTransaction} onCancel={() => setView('DASHBOARD')} projects={projects} />;

      case 'DEBTS':
        return <DebtManager debts={debts} onAddDebt={handleAddDebt} onDeleteDebt={handleDeleteDebt} />;

      case 'PROJECTS':
        return (
          <div className="p-4 space-y-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Mis Cultivos</h1>
            {projects.map(p => (
              <button 
                key={p.id}
                onClick={() => handleProjectSelect(p.id)}
                className="w-full bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center group hover:border-green-300 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-green-50 p-3 rounded-full text-green-600">
                    <Sprout size={24} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-gray-800 text-lg">{p.name}</h3>
                    <p className="text-sm text-gray-500">{p.type === 'GREENHOUSE' ? 'Invernadero' : 'Campo Abierto'}</p>
                    <span className="text-xs mt-1 inline-block bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                       Var: {p.variety}
                    </span>
                  </div>
                </div>
                <ChevronRight className="text-gray-300 group-hover:text-green-500" />
              </button>
            ))}
          </div>
        );

      case 'PROJECT_DETAIL':
        const selectedProject = projects.find(p => p.id === selectedProjectId);
        if (!selectedProject) return <div>Project not found</div>;
        return (
          <AgroProjectView 
            project={selectedProject} 
            transactions={transactions} 
            activities={activities}
            onBack={() => setView('PROJECTS')}
            onAddActivity={handleAddActivity}
          />
        );

      case 'AI_ADVISOR':
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Asesor IA</h2>
            <p className="text-gray-500 mb-6 text-sm">Análisis inteligente de tus finanzas y cultivos usando Gemini.</p>
            
            {loadingAdvice ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Loader2 className="animate-spin mb-4" size={40} />
                <p>Analizando tus números...</p>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-purple-100 prose prose-green prose-sm max-w-none">
                 {/* Rendering markdown-like text simply for this demo */}
                 <div className="whitespace-pre-line text-gray-700 leading-relaxed">
                   {aiAdvice}
                 </div>
                 <button 
                   onClick={() => { setAiAdvice(""); setLoadingAdvice(true); }}
                   className="mt-6 w-full py-3 bg-purple-600 text-white rounded-xl font-bold shadow hover:bg-purple-700"
                 >
                   Actualizar Análisis
                 </button>
              </div>
            )}
          </div>
        );

      default:
        return <Dashboard transactions={transactions} projects={projects} />;
    }
  };

  return (
    <Layout currentView={view} setView={setView}>
      {renderContent()}
    </Layout>
  );
};

export default App;