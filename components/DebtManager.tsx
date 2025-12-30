import React, { useState } from 'react';
import { Debt } from '../types';
import { Landmark, Plus, Trash2, Calendar } from 'lucide-react';

interface DebtManagerProps {
  debts: Debt[];
  onAddDebt: (debt: Omit<Debt, 'id'>) => void;
  onDeleteDebt: (id: string) => void;
}

export const DebtManager: React.FC<DebtManagerProps> = ({ debts, onAddDebt, onDeleteDebt }) => {
  const [showForm, setShowForm] = useState(false);
  const [entity, setEntity] = useState('');
  const [amount, setAmount] = useState('');
  const [interest, setInterest] = useState('');
  const [description, setDescription] = useState('');

  const totalDebt = debts.reduce((sum, d) => sum + d.amount, 0);
  const totalMonthlyInterest = debts.reduce((sum, d) => sum + (d.amount * (d.interestRate / 100)), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDebt({
      entity,
      amount: parseFloat(amount),
      interestRate: parseFloat(interest),
      description,
      startDate: new Date().toISOString().split('T')[0]
    });
    setEntity('');
    setAmount('');
    setInterest('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="p-4 space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Deudas</h1>
        <p className="text-gray-500 text-sm">Control de bancos y pasivos</p>
      </header>

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-start mb-4">
          <div>
             <p className="text-red-100 text-sm font-medium">Deuda Total Capital</p>
             <h2 className="text-3xl font-bold mt-1">${totalDebt.toLocaleString()}</h2>
          </div>
          <div className="bg-white/20 p-2 rounded-lg">
            <Landmark size={24} className="text-white" />
          </div>
        </div>
        <div className="border-t border-white/20 pt-3">
          <p className="text-xs text-red-200">Intereses Mensuales Estimados</p>
          <p className="font-semibold text-lg">${totalMonthlyInterest.toLocaleString()}/mes</p>
        </div>
      </div>

      {/* Action Button */}
      {!showForm && (
        <button 
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-green-500 hover:text-green-600 transition-colors"
        >
          <Plus size={20} />
          Registrar Nueva Deuda
        </button>
      )}

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
          <h3 className="font-bold text-gray-800 text-sm">Nueva Obligación</h3>
          <input 
            placeholder="Entidad / Banco" 
            value={entity}
            onChange={e => setEntity(e.target.value)}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <input 
              type="number"
              placeholder="Monto ($)" 
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full p-2 border border-gray-200 rounded-lg text-sm"
              required
            />
            <input 
              type="number"
              placeholder="Interés Mensual (%)" 
              value={interest}
              onChange={e => setInterest(e.target.value)}
              className="w-full p-2 border border-gray-200 rounded-lg text-sm"
              step="0.01"
              required
            />
          </div>
          <input 
            placeholder="Descripción (ej. Libre Inversión)" 
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm"
            required
          />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold">Guardar</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg text-sm font-semibold">Cancelar</button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-3">
        <h3 className="font-bold text-gray-800 text-sm">Obligaciones Activas</h3>
        {debts.length === 0 && <p className="text-gray-400 text-sm italic">Sin deudas registradas.</p>}
        {debts.map(debt => (
          <div key={debt.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-50 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-gray-800">{debt.entity}</h4>
                <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded font-bold">
                  {debt.interestRate}% Int.
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{debt.description}</p>
              <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                <Calendar size={12} />
                Inicio: {debt.startDate}
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-900">${debt.amount.toLocaleString()}</p>
              <button 
                onClick={() => onDeleteDebt(debt.id)}
                className="mt-2 text-gray-400 hover:text-red-500 p-1"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};