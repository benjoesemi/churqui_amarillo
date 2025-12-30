import React from 'react';
import { Transaction, TransactionType, Category, Project } from '../types';
import { Wallet, TrendingUp, TrendingDown, Landmark, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

interface DashboardProps {
  transactions: Transaction[];
  projects: Project[];
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, projects }) => {
  // --- Global Totals (Lifetime) ---
  const totalIncome = transactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalInvestment = transactions
    .filter(t => t.type === TransactionType.INVESTMENT)
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  // --- Monthly Calculation Logic ---
  const now = new Date();
  const currentMonthKey = now.toISOString().slice(0, 7); // "YYYY-MM"
  
  const prevDate = new Date(now);
  prevDate.setMonth(prevDate.getMonth() - 1);
  const prevMonthKey = prevDate.toISOString().slice(0, 7); // Previous "YYYY-MM"

  const currentMonthTx = transactions.filter(t => t.date.startsWith(currentMonthKey));
  const prevMonthTx = transactions.filter(t => t.date.startsWith(prevMonthKey));

  // Monthly Totals
  const currentMonthIncome = currentMonthTx
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const currentMonthExpense = currentMonthTx
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  const prevMonthExpense = prevMonthTx
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  // --- Category Comparison Data Preparation ---
  // We focus on Expenses for the chart as it's the most useful comparison
  const getExpensesByCategory = (txs: Transaction[]) => {
    const map = new Map<string, number>();
    txs.filter(t => t.type === TransactionType.EXPENSE).forEach(t => {
      map.set(t.category, (map.get(t.category) || 0) + t.amount);
    });
    return map;
  };

  const currentCatMap = getExpensesByCategory(currentMonthTx);
  const prevCatMap = getExpensesByCategory(prevMonthTx);

  // Merge categories to ensure we show everything relevant
  const allCategories = Array.from(new Set([...currentCatMap.keys(), ...prevCatMap.keys()]));

  const comparisonData = allCategories.map(cat => ({
    name: cat,
    Actual: currentCatMap.get(cat) || 0,
    Anterior: prevCatMap.get(cat) || 0,
    // Helper for sorting
    total: (currentCatMap.get(cat) || 0) + (prevCatMap.get(cat) || 0)
  }))
  .sort((a, b) => b.total - a.total) // Sort by highest spender
  .slice(0, 5); // Take top 5 for cleaner mobile view

  // Recent Transactions
  const recentTx = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const currentMonthName = monthNames[now.getMonth()];

  return (
    <div className="p-4 space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hola, Socio 👋</h1>
          <p className="text-gray-500 text-sm">Resumen Financiero</p>
        </div>
        <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold">
          JD
        </div>
      </header>

      {/* Main Balance Card (Lifetime) */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10"></div>
        <p className="text-green-100 text-sm font-medium">Balance Neto Global</p>
        <h2 className="text-3xl font-bold mt-1">${netBalance.toLocaleString()}</h2>
        
        <div className="mt-6 flex justify-between">
          <div>
            <div className="flex items-center gap-1 text-green-200 text-xs mb-1">
              <TrendingDown size={14} /> Total Gastos
            </div>
            <p className="font-semibold text-lg">${totalExpense.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end gap-1 text-green-200 text-xs mb-1">
              <Landmark size={14} /> Capex (Inv.)
            </div>
            <p className="font-semibold text-lg">${totalInvestment.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Monthly Summary Section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={18} className="text-gray-600" />
          <h3 className="font-bold text-gray-800 text-sm">Resumen de {currentMonthName}</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold">Ingresos</p>
            <p className="text-xl font-bold text-green-600 mt-1">${currentMonthIncome.toLocaleString()}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
              <ArrowUpRight size={12} className="text-green-500" />
              <span>Este mes</span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold">Gastos</p>
            <p className="text-xl font-bold text-red-500 mt-1">${currentMonthExpense.toLocaleString()}</p>
            <div className="flex items-center gap-1 mt-2 text-xs">
              {currentMonthExpense > prevMonthExpense ? (
                <span className="text-red-500 flex items-center gap-1 font-medium">
                  <ArrowUpRight size={12} />
                  +${(currentMonthExpense - prevMonthExpense).toLocaleString()}
                </span>
              ) : (
                <span className="text-green-500 flex items-center gap-1 font-medium">
                  <ArrowDownRight size={12} />
                  -${(prevMonthExpense - currentMonthExpense).toLocaleString()}
                </span>
              )}
              <span className="text-gray-400">vs mes ant.</span>
            </div>
          </div>
        </div>

        {/* Comparative Chart */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="font-bold text-gray-700 mb-4 text-xs uppercase text-center">Comparativa de Gastos (Top Categorías)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={comparisonData} 
              layout="vertical" // Horizontal bars for easier reading of category names
              margin={{ top: 0, right: 10, left: 10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
              <XAxis type="number" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={70} 
                fontSize={10} 
                tick={{fill: '#4b5563'}} 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend wrapperStyle={{ fontSize: '10px' }} />
              <Bar dataKey="Actual" name={currentMonthName} fill="#16a34a" radius={[0, 4, 4, 0]} barSize={10} />
              <Bar dataKey="Anterior" name="Mes Anterior" fill="#9ca3af" radius={[0, 4, 4, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3 text-sm">Actividad Reciente</h3>
        <div className="space-y-3">
          {recentTx.map(t => (
            <div key={t.id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${t.type === TransactionType.INCOME ? 'bg-green-100 text-green-600' : 'bg-red-50 text-red-500'}`}>
                   {t.type === TransactionType.INCOME ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{t.description}</p>
                  <p className="text-xs text-gray-400">{t.category}</p>
                </div>
              </div>
              <span className={`font-bold text-sm ${t.type === TransactionType.INCOME ? 'text-green-600' : 'text-gray-800'}`}>
                {t.type === TransactionType.INCOME ? '+' : ''} ${t.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};