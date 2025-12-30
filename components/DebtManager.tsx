import React, { useState } from 'react';
import { Debt } from '../types';
import { Landmark, Plus, Trash2, Calendar, AlertCircle, Clock } from 'lucide-react';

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
  const [paymentDay, setPaymentDay] = useState('');
  const [description, setDescription] = useState('');

  const totalDebt = debts.reduce((sum, d) => sum + d.amount, 0);
  const totalMonthlyInterest = debts.reduce((sum, d) => sum + (d.amount * (d.interestRate / 100)), 0);

  // Logic to calculate days until next payment
  const getDaysUntilDue = (day: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    // Determine the due date for the current month
    // Handle end-of-month edge cases (e.g. user set 31, but it's Feb)
    const lastDayOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const actualPaymentDayCurrent = Math.min(day, lastDayOfCurrentMonth);
    
    let due = new Date(currentYear, currentMonth, actualPaymentDayCurrent);

    // If today is past the due date, it's next month
    if (today > due) {
      const lastDayOfNextMonth = new Date(currentYear, currentMonth + 2, 0).getDate();
      const actualPaymentDayNext = Math.min(day, lastDayOfNextMonth);
      due = new Date(currentYear, currentMonth + 1, actualPaymentDayNext);
    }

    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getUrgencyColor = (days: number) => {
    if (days <= 3) return 'bg-red-50 text-red-600 border-red-200'; // Critical
    if (days <= 7) return 'bg-yellow-50 text-yellow-600 border-yellow-200'; // Warning
    return 'bg-gray-50 text-gray-400 border-gray-100'; // Normal
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDebt({
      entity,
      amount: parseFloat(amount),
      interestRate: parseFloat(interest),
      paymentDay: parseInt(paymentDay, 10),
      description,
      startDate: new Date().toISOString().split('T')[0]
    });
    setEntity('');
    setAmount('');
    setInterest('');
    setPaymentDay('');
    setDescription('');
    setShowForm(false);
  };

  // Check for any urgent debts for the main alert
  const urgentDebts = debts.filter(d => getDaysUntilDue(d.paymentDay) <= 5);

  return (
    <div className="p-4 space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Deudas</h1>
        <p className="text-gray-500 text-sm">Control de bancos y pasivos</p>
      </header>

      {/* Warning Banner */}
      {urgentDebts.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="text-orange-500 shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-orange-800 text-sm">Próximos Vencimientos</h4>
            <p className="text-xs text-orange-700 mt-1">
              Tienes {urgentDebts.length} pago{urgentDebts.length > 1 ? 's' : ''} pendiente{urgentDebts.length > 1 ? 's' : ''} para los próximos 5 días.
            </p>
          </div>
        </div>
      )}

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
            type="number"
            placeholder="Día de Pago (1-31)" 
            value={paymentDay}
            onChange={e => {
              const val = parseInt(e.target.value);
              if (!val || (val >= 1 && val <= 31)) setPaymentDay(e.target.value);
            }}
            className="w-full p-2 border border-gray-200 rounded-lg text-sm"
            min="1"
            max="31"
            required
          />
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
        {debts.map(debt => {
          const daysDue = getDaysUntilDue(debt.paymentDay);
          const urgencyClass = getUrgencyColor(daysDue);
          
          return (
            <div key={debt.id} className={`bg-white p-4 rounded-xl shadow-sm border flex justify-between items-start ${urgencyClass.includes('border-red') ? 'border-red-200' : 'border-gray-50'}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-gray-800">{debt.entity}</h4>
                  <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded font-bold">
                    {debt.interestRate}% Int.
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{debt.description}</p>
                <div className="flex flex-col gap-1 mt-2">
                   <div className="flex items-center gap-1 text-xs text-gray-400">
                     <Calendar size={12} />
                     Inicio: {debt.startDate}
                   </div>
                   {/* Payment Reminder Badge */}
                   <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md w-fit font-medium ${urgencyClass}`}>
                      <Clock size={12} />
                      {daysDue === 0 ? 'Pago Hoy' : `Vence en ${daysDue} días`}
                   </div>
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
          );
        })}
      </div>
    </div>
  );
};