import { ActivityLog, ActivityType, Category, Debt, Project, ProjectStatus, Transaction, TransactionType } from './types';

export const INCOME_CATEGORIES = [
  Category.SALARY,
  Category.CRYPTO,
  Category.AIRBNB_INCOME,
  Category.AGRICULTURE_SALES,
  Category.OTHER_INCOME,
];

export const EXPENSE_CATEGORIES = [
  Category.FAMILY,
  Category.AIRBNB_EXPENSE,
  Category.PERSONAL,
  Category.DEBT_PAYMENT,
  Category.AGRO_SEEDS,
  Category.AGRO_REMEDIES,
  Category.AGRO_GAS,
  Category.AGRO_LABOR,
  Category.AGRO_HARVEST,
];

export const INVESTMENT_CATEGORIES = [
  Category.AGRO_INSTALLATION, // Capex
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Invernadero Tomate - Lote A',
    variety: 'Chonto Santa Clara',
    type: 'GREENHOUSE',
    status: ProjectStatus.ACTIVE,
    startDate: '2024-01-15',
    partnerSharePercentage: 30,
    userSharePercentage: 70,
  },
  {
    id: 'p2',
    name: 'Cebolla Campo Abierto - Sector 2',
    variety: 'Red Onion Hybrid',
    type: 'OPEN_FIELD',
    status: ProjectStatus.PLANNING,
    startDate: '2024-06-01',
    partnerSharePercentage: 30,
    userSharePercentage: 70,
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', amount: 2500, type: TransactionType.INCOME, category: Category.SALARY, description: 'Sueldo Mensual', date: '2024-05-01' },
  { id: 't2', amount: 450, type: TransactionType.INCOME, category: Category.CRYPTO, description: 'Profit Bitcoin', date: '2024-05-05' },
  { id: 't3', amount: 1200, type: TransactionType.INVESTMENT, category: Category.AGRO_INSTALLATION, description: 'Estructura Metálica Invernadero', date: '2024-02-10', projectId: 'p1' },
  { id: 't4', amount: 800, type: TransactionType.INVESTMENT, category: Category.AGRO_INSTALLATION, description: 'Sistema de Riego por Goteo', date: '2024-02-15', projectId: 'p1' },
  { id: 't5', amount: 150, type: TransactionType.EXPENSE, category: Category.AGRO_SEEDS, description: 'Semillas Tomate', date: '2024-03-01', projectId: 'p1' },
  { id: 't6', amount: 200, type: TransactionType.EXPENSE, category: Category.AGRO_REMEDIES, description: 'Fertilizantes Iniciales', date: '2024-03-05', projectId: 'p1' },
  { id: 't7', amount: 300, type: TransactionType.EXPENSE, category: Category.FAMILY, description: 'Compras Supermercado', date: '2024-05-10' },
  { id: 't8', amount: 120, type: TransactionType.EXPENSE, category: Category.AIRBNB_EXPENSE, description: 'Limpieza Airbnb', date: '2024-05-12' },
];

export const INITIAL_DEBTS: Debt[] = [
  {
    id: 'd1',
    entity: 'Banco Agrario',
    amount: 5000,
    interestRate: 1.5,
    description: 'Préstamo Libre Inversión',
    startDate: '2024-01-01',
    paymentDay: 5 // Default payment day
  }
];

export const INITIAL_ACTIVITIES: ActivityLog[] = [
  { id: 'a1', projectId: 'p1', date: '2024-01-15', type: ActivityType.PLANNING, description: 'Diseño del plan de siembra', notes: 'Densidad de 3 plantas por m2' },
  { id: 'a2', projectId: 'p1', date: '2024-02-20', type: ActivityType.SOWING, description: 'Trasplante de plántulas', notes: 'Variedad Santa Clara, buen estado radicular' },
  { id: 'a3', projectId: 'p1', date: '2024-03-10', type: ActivityType.PEST_CONTROL, description: 'Aplicación preventiva mosca blanca', notes: 'Se usó producto orgánico' },
  { id: 'a4', projectId: 'p1', date: '2024-03-25', type: ActivityType.ISSUE, description: 'Falla en gotero línea 3', notes: 'Se detectó estrés hídrico en 5 plantas. Corregido.' },
];