import React, { useState } from 'react';
import { Project, Transaction, TransactionType, ProjectFinancials, ActivityLog, ActivityType } from '../types';
import { ArrowLeft, TrendingUp, Users, DollarSign, Sprout, Droplets, ClipboardList, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { analyzeCropLearningCurve } from '../services/geminiService';

interface AgroProjectViewProps {
  project: Project;
  transactions: Transaction[];
  activities: ActivityLog[];
  onBack: () => void;
  onAddActivity: (activity: Omit<ActivityLog, 'id'>) => void;
}

export const AgroProjectView: React.FC<AgroProjectViewProps> = ({ project, transactions, activities, onBack, onAddActivity }) => {
  const [activeTab, setActiveTab] = useState<'FINANCIAL' | 'OPERATIONS'>('FINANCIAL');
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [newActivity, setNewActivity] = useState({ description: '', type: ActivityType.NOTE, notes: '' });
  
  // AI Analysis State
  const [analysis, setAnalysis] = useState<string>('');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // Filter transactions and activities for this project
  const projectTx = transactions.filter(t => t.projectId === project.id);
  const projectActivities = activities.filter(a => a.projectId === project.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Calculate financials
  const calculateFinancials = (): ProjectFinancials => {
    let totalInvestment = 0; // Capex
    let totalOperationalCost = 0; // Opex
    let totalRevenue = 0;

    projectTx.forEach(t => {
      if (t.type === TransactionType.INVESTMENT) {
        totalInvestment += t.amount;
      } else if (t.type === TransactionType.EXPENSE) {
        totalOperationalCost += t.amount;
      } else if (t.type === TransactionType.INCOME) {
        totalRevenue += t.amount;
      }
    });

    const netOperationalProfit = totalRevenue - totalOperationalCost;
    
    // Split Logic: 70/30 only on profits
    const distributableProfit = Math.max(0, netOperationalProfit);
    const userProfitShare = distributableProfit * (project.userSharePercentage / 100);
    const partnerProfitShare = distributableProfit * (project.partnerSharePercentage / 100);

    const roi = totalInvestment > 0 ? ((userProfitShare - totalInvestment) / totalInvestment) * 100 : 0;

    return {
      totalInvestment,
      totalOperationalCost,
      totalRevenue,
      netOperationalProfit,
      userProfitShare,
      partnerProfitShare,
      roi
    };
  };

  const stats = calculateFinancials();

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    onAddActivity({
      projectId: project.id,
      date: new Date().toISOString().split('T')[0],
      type: newActivity.type,
      description: newActivity.description,
      notes: newActivity.notes
    });
    setNewActivity({ description: '', type: ActivityType.NOTE, notes: '' });
    setShowActivityForm(false);
  };

  const runAnalysis = async () => {
    setLoadingAnalysis(true);
    const result = await analyzeCropLearningCurve(project, projectActivities);
    setAnalysis(result);
    setLoadingAnalysis(false);
  };

  const renderFinancials = () => {
    const dataDistribution = [
      { name: 'Mi Parte (70%)', value: stats.userProfitShare, color: '#16a34a' },
      { name: 'Socio (30%)', value: stats.partnerProfitShare, color: '#ca8a04' },
    ];

    const StatCard = ({ label, value, subValue, icon: Icon, color }: any) => (
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <span className="text-gray-500 text-xs font-medium uppercase">{label}</span>
          <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
            <Icon size={16} className={color.replace('bg-', 'text-')} />
          </div>
        </div>
        <div className="text-xl font-bold text-gray-800">${value.toLocaleString()}</div>
        {subValue && <div className="text-xs text-gray-400 mt-1">{subValue}</div>}
      </div>
    );

    return (
      <div className="space-y-6 animate-in fade-in">
        <div className="grid grid-cols-2 gap-3">
          <StatCard 
            label="Inversión Inicial" 
            value={stats.totalInvestment} 
            subValue="100% Cubierto por Mí"
            icon={Sprout} 
            color="bg-blue-500 text-blue-600" 
          />
          <StatCard 
            label="Gastos Operativos" 
            value={stats.totalOperationalCost} 
            subValue="Insumos, Mano de obra"
            icon={Droplets} 
            color="bg-red-500 text-red-600" 
          />
          <StatCard 
            label="Ingresos Totales" 
            value={stats.totalRevenue} 
            subValue="Ventas Cosecha"
            icon={DollarSign} 
            color="bg-green-500 text-green-600" 
          />
          <StatCard 
            label="Utilidad Operativa" 
            value={stats.netOperationalProfit} 
            subValue="Ingresos - Gastos Op."
            icon={TrendingUp} 
            color={stats.netOperationalProfit >= 0 ? "bg-green-600 text-green-700" : "bg-red-500 text-red-600"} 
          />
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <Users size={18} className="text-blue-600" />
              Distribución de Ganancias
            </h2>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">Base: Utilidad Op.</span>
          </div>

          {stats.netOperationalProfit > 0 ? (
            <div className="flex flex-col md:flex-row items-center">
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dataDistribution}
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {dataDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full mt-4 space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-100">
                  <span className="text-sm font-medium text-green-900">Yo (70%)</span>
                  <span className="font-bold text-green-700">${stats.userProfitShare.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                  <span className="text-sm font-medium text-yellow-900">Socio (30%)</span>
                  <span className="font-bold text-yellow-700">${stats.partnerProfitShare.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400 text-sm">
              Aún no hay ganancias operativas para distribuir.
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderOperations = () => (
    <div className="space-y-6 animate-in fade-in">
      {/* AI Analysis Button & Result */}
      <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-purple-900 font-bold flex items-center gap-2">
            <Sprout size={18} />
            Análisis de Aprendizaje
          </h3>
          <button 
            onClick={runAnalysis}
            disabled={loadingAnalysis}
            className="text-xs bg-purple-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
          >
            {loadingAnalysis ? 'Analizando...' : 'Generar Reporte'}
          </button>
        </div>
        
        {analysis && (
          <div className="mt-3 bg-white p-3 rounded-lg text-sm text-gray-700 border border-purple-100 prose prose-sm max-w-none">
            <div className="whitespace-pre-line">{analysis}</div>
          </div>
        )}
        {!analysis && !loadingAnalysis && (
          <p className="text-xs text-purple-600 opacity-70">
            Genera un reporte basado en tus registros para entender errores, riesgos y comportamiento de la variedad.
          </p>
        )}
      </div>

      {/* Activity Form */}
      {!showActivityForm ? (
        <button 
          onClick={() => setShowActivityForm(true)}
          className="w-full py-3 bg-white border border-gray-200 rounded-xl text-gray-500 font-medium flex items-center justify-center gap-2 hover:bg-gray-50"
        >
          <Plus size={18} /> Registrar Actividad / Incidente
        </button>
      ) : (
        <form onSubmit={handleSaveActivity} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
          <h4 className="font-bold text-gray-800 text-sm">Nueva Entrada en Bitácora</h4>
          
          <select 
            value={newActivity.type}
            onChange={e => setNewActivity({...newActivity, type: e.target.value as ActivityType})}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-gray-50"
          >
            {Object.values(ActivityType).map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <input 
            placeholder="¿Qué se hizo o qué pasó?"
            value={newActivity.description}
            onChange={e => setNewActivity({...newActivity, description: e.target.value})}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm"
            required
          />
          
          <textarea 
            placeholder="Detalles adicionales, observaciones, costos ocultos..."
            value={newActivity.notes}
            onChange={e => setNewActivity({...newActivity, notes: e.target.value})}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm h-20"
          />

          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold">Guardar</button>
            <button type="button" onClick={() => setShowActivityForm(false)} className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg text-sm font-semibold">Cancelar</button>
          </div>
        </form>
      )}

      {/* Timeline */}
      <div className="relative border-l-2 border-gray-200 ml-3 space-y-6 pb-4">
        {projectActivities.map((activity) => (
          <div key={activity.id} className="ml-6 relative">
            <span className={`absolute -left-[31px] flex items-center justify-center w-8 h-8 rounded-full ring-4 ring-white ${
              activity.type === ActivityType.ISSUE ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
            }`}>
              {activity.type === ActivityType.ISSUE ? <AlertCircle size={14} /> : <ClipboardList size={14} />}
            </span>
            <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-gray-800 text-sm">{activity.type}</h4>
                <span className="text-xs text-gray-400">{activity.date}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
              {activity.notes && (
                <div className="mt-2 text-xs bg-gray-50 p-2 rounded text-gray-500 italic">
                  "{activity.notes}"
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-4 pb-24 space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <div className="flex items-center space-x-3">
          <button onClick={onBack} className="p-2 bg-white rounded-full shadow-sm">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">{project.name}</h1>
            <span className="text-xs text-gray-500">Var. {project.variety}</span>
          </div>
        </div>
        
        {/* Tab Switcher */}
        <div className="flex bg-gray-200 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('FINANCIAL')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'FINANCIAL' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
            }`}
          >
            Finanzas
          </button>
          <button 
            onClick={() => setActiveTab('OPERATIONS')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'OPERATIONS' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
            }`}
          >
            Operaciones y Bitácora
          </button>
        </div>
      </div>

      {activeTab === 'FINANCIAL' ? renderFinancials() : renderOperations()}

    </div>
  );
};