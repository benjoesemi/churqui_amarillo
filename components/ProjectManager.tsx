import React, { useState } from 'react';
import { Project, ProjectStatus } from '../types';
import { Sprout, Plus, Calendar, Users, ArrowRight, X, Save, Leaf } from 'lucide-react';

interface ProjectManagerProps {
  projects: Project[];
  onAddProject: (project: Omit<Project, 'id'>) => void;
  onSelectProject: (projectId: string) => void;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({ projects, onAddProject, onSelectProject }) => {
  const [isCreating, setIsCreating] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [variety, setVariety] = useState('');
  const [type, setType] = useState<'GREENHOUSE' | 'OPEN_FIELD'>('GREENHOUSE');
  const [status, setStatus] = useState<ProjectStatus>(ProjectStatus.PLANNING);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [userShare, setUserShare] = useState(70); // Default based on user context
  const [partnerShare, setPartnerShare] = useState(30);

  const handleShareChange = (val: number, isUser: boolean) => {
    if (isUser) {
      setUserShare(val);
      setPartnerShare(100 - val);
    } else {
      setPartnerShare(val);
      setUserShare(100 - val);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProject({
      name,
      variety,
      type,
      status,
      startDate,
      userSharePercentage: userShare,
      partnerSharePercentage: partnerShare
    });
    // Reset and close
    setName('');
    setVariety('');
    setIsCreating(false);
  };

  if (isCreating) {
    return (
      <div className="p-4 bg-white min-h-full animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Leaf className="text-green-600" />
            Nuevo Cultivo
          </h2>
          <button onClick={() => setIsCreating(false)} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Nombre del Proyecto</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ej. Invernadero Tomate Lote B"
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Variedad</label>
              <input
                value={variety}
                onChange={e => setVariety(e.target.value)}
                placeholder="Ej. Chonto Santa Clara"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Tipo</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as any)}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              >
                <option value="GREENHOUSE">Invernadero</option>
                <option value="OPEN_FIELD">Campo Abierto</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Estado Inicial</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as ProjectStatus)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
            >
              {Object.values(ProjectStatus).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Fecha de Inicio</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              required
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <h4 className="flex items-center gap-2 text-sm font-bold text-blue-800 mb-3">
              <Users size={16} />
              Acuerdo de Sociedad
            </h4>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-xs text-blue-600 block mb-1">Mi Parte (%)</label>
                <input
                  type="number"
                  value={userShare}
                  onChange={e => handleShareChange(Number(e.target.value), true)}
                  className="w-full p-2 border border-blue-200 rounded-lg text-center font-bold text-blue-900"
                />
              </div>
              <div className="text-blue-300 font-bold text-xl">/</div>
              <div className="flex-1">
                <label className="text-xs text-blue-600 block mb-1">Socio (%)</label>
                <input
                  type="number"
                  value={partnerShare}
                  onChange={e => handleShareChange(Number(e.target.value), false)}
                  className="w-full p-2 border border-blue-200 rounded-lg text-center font-bold text-blue-900"
                />
              </div>
            </div>
            <p className="text-xs text-blue-500 mt-2">
              * Las ganancias operativas se dividirán según estos porcentajes después de cubrir gastos.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-green-700 flex items-center justify-center gap-2 mt-4"
          >
            <Save size={20} />
            Crear Proyecto
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Cultivos</h1>
          <p className="text-gray-500 text-sm">Administra tus inversiones agrícolas</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-green-600 text-white p-2 rounded-full shadow-lg hover:bg-green-700"
        >
          <Plus size={24} />
        </button>
      </header>

      <div className="space-y-4">
        {projects.length === 0 && (
          <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
            <Sprout size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No tienes cultivos registrados.</p>
            <button onClick={() => setIsCreating(true)} className="text-green-600 font-bold text-sm mt-2">
              Comenzar un proyecto
            </button>
          </div>
        )}

        {projects.map(p => (
          <div 
            key={p.id}
            onClick={() => onSelectProject(p.id)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer group hover:border-green-300 transition-all"
          >
            <div className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${p.type === 'GREENHOUSE' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    <Sprout size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-base">{p.name}</h3>
                    <p className="text-xs text-gray-500 font-medium">{p.type === 'GREENHOUSE' ? 'Invernadero' : 'Campo Abierto'} • {p.variety}</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-1 rounded-lg">
                  <ArrowRight size={16} className="text-gray-400 group-hover:text-green-500" />
                </div>
              </div>
              
              <div className="mt-4 flex items-center gap-4 text-xs text-gray-500 border-t border-gray-50 pt-3">
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  {p.startDate}
                </div>
                <div className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${
                    p.status === ProjectStatus.ACTIVE ? 'bg-green-500' : 
                    p.status === ProjectStatus.PLANNING ? 'bg-blue-500' : 'bg-gray-400'
                  }`} />
                  {p.status}
                </div>
                <div className="ml-auto flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                  <Users size={12} />
                  {p.userSharePercentage}% / {p.partnerSharePercentage}%
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};