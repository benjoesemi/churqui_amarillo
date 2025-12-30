export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  INVESTMENT = 'INVESTMENT' // Initial CAPEX (User covers 100%)
}

export enum Category {
  // Income
  SALARY = 'Salario',
  CRYPTO = 'Trading Cripto',
  AIRBNB_INCOME = 'Airbnb (Ingreso)',
  OTHER_INCOME = 'Otros Ingresos',
  AGRICULTURE_SALES = 'Venta Cosecha',

  // Expenses
  FAMILY = 'Familiares',
  AIRBNB_EXPENSE = 'Airbnb (Gastos)',
  PERSONAL = 'Personales',
  DEBT_PAYMENT = 'Pago Deuda',
  
  // Agriculture Specific
  AGRO_INSTALLATION = 'Instalación (Invernadero/Riego)',
  AGRO_SEEDS = 'Semillas/Plántulas',
  AGRO_REMEDIES = 'Remedios/Insumos',
  AGRO_GAS = 'Gasolina/Transporte',
  AGRO_LABOR = 'Mano de Obra',
  AGRO_HARVEST = 'Gastos Cosecha'
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
  date: string;
  projectId?: string; // Optional link to a specific project
}

export enum ProjectStatus {
  PLANNING = 'Planificación',
  ACTIVE = 'En Curso',
  HARVESTING = 'Cosechando',
  COMPLETED = 'Finalizado'
}

export enum ActivityType {
  PLANNING = 'Planificación',
  SOWING = 'Siembra',
  IRRIGATION = 'Riego',
  FERTILIZATION = 'Fertilización',
  PEST_CONTROL = 'Control Plagas',
  PRUNING = 'Poda/Labor',
  ISSUE = 'Incidente/Riesgo',
  HARVEST = 'Cosecha',
  NOTE = 'Nota General'
}

export interface ActivityLog {
  id: string;
  projectId: string;
  date: string;
  type: ActivityType;
  description: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string; 
  variety: string; // e.g., "Tomate Chonto"
  type: 'GREENHOUSE' | 'OPEN_FIELD';
  status: ProjectStatus;
  startDate: string;
  partnerSharePercentage: number; 
  userSharePercentage: number; 
}

export interface ProjectFinancials {
  totalInvestment: number; 
  totalOperationalCost: number; 
  totalRevenue: number;
  netOperationalProfit: number;
  userProfitShare: number;
  partnerProfitShare: number;
  roi: number; 
}

export interface Debt {
  id: string;
  entity: string; // Bank name or Person
  amount: number;
  interestRate: number; // Monthly percentage
  description: string;
  startDate: string;
  paymentDay: number; // Day of the month (1-31) when payment is due
}

export type ViewState = 'DASHBOARD' | 'TRANSACTIONS' | 'PROJECTS' | 'PROJECT_DETAIL' | 'DEBTS' | 'AI_ADVISOR';