import React, { useState } from 'react';
import { Transaction, TransactionType, Category, Project } from '../types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, INVESTMENT_CATEGORIES } from '../constants';
import { Save, X } from 'lucide-react';

interface TransactionFormProps {
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
  projects: Project[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onSave, onCancel, projects }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(Category.PERSONAL);
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;

    onSave({
      amount: parseFloat(amount),
      type,
      category,
      description,
      date,
      projectId: projectId || undefined
    });
  };

  const getCategories = () => {
    switch(type) {
      case TransactionType.INCOME: return INCOME_CATEGORIES;
      case TransactionType.EXPENSE: return EXPENSE_CATEGORIES;
      case TransactionType.INVESTMENT: return INVESTMENT_CATEGORIES;
      default: return [];
    }
  };

  return (
    <div className="p-4 bg-white min-h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Nueva Transacción</h2>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Type Selector */}
        <div className="grid grid-cols-3 gap-2 bg-gray-100 p-1 rounded-lg">
          {[TransactionType.INCOME, TransactionType.EXPENSE, TransactionType.INVESTMENT].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                // Reset category to first of new type
                if (t === TransactionType.INCOME) setCategory(INCOME_CATEGORIES[0]);
                else if (t === TransactionType.EXPENSE) setCategory(EXPENSE_CATEGORIES[0]);
                else setCategory(INVESTMENT_CATEGORIES[0]);
              }}
              className={`py-2 text-xs font-bold rounded-md transition-all ${
                type === t 
                  ? 'bg-white text-green-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t === TransactionType.INCOME ? 'INGRESO' : t === TransactionType.EXPENSE ? 'GASTO' : 'INVERSIÓN'}
            </button>
          ))}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Monto</label>
          <div className="relative">
            <span className="absolute left-3 top-3 text-gray-400">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-lg font-bold text-gray-800"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        {/* Project Selector (if applicable) */}
        {(type === TransactionType.INVESTMENT || category.toString().includes('Agro') || category.toString().includes('Cosecha')) && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Proyecto (Opcional)</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
            >
              <option value="">-- General / Ninguno --</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Categoría</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
          >
            {getCategories().map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Descripción</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
            placeholder="Ej: Semillas de tomate"
            required
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Fecha</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-green-700 transition-transform active:scale-95 flex items-center justify-center gap-2"
        >
          <Save size={20} />
          Guardar Movimiento
        </button>
      </form>
    </div>
  );
};