import { GoogleGenAI } from "@google/genai";
import { Transaction, Project, ProjectFinancials, ActivityLog } from "../types";

// Helper function to initialize AI only when needed.
// This prevents the app from crashing on load if process.env.API_KEY is undefined.
const getAiInstance = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key no encontrada en process.env.API_KEY");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const getFinancialAdvice = async (
  transactions: Transaction[],
  projects: Project[],
  projectFinancials: Record<string, ProjectFinancials>
): Promise<string> => {
  try {
    const ai = getAiInstance();
    if (!ai) {
      return "⚠️ Error: No se detectó la API Key. Por favor configura la variable de entorno 'API_KEY' en el panel de Vercel.";
    }

    const summary = JSON.stringify({
      recent_transactions_count: transactions.length,
      active_projects: projects.map(p => p.name),
      project_health: projects.map(p => ({
        name: p.name,
        financials: projectFinancials[p.id]
      }))
    });

    const prompt = `
      Actúa como un experto asesor financiero agrícola. Analiza estos datos JSON de mi situación financiera personal y agrícola:
      ${summary}
      
      Dame 3 consejos breves y directos en español sobre:
      1. Salud general del flujo de caja (considerando ingresos vs gastos).
      2. Rentabilidad de mis proyectos agrícolas (Invernadero/Cebolla).
      3. Una sugerencia de optimización de gastos.
      
      Sé conciso. Formato Markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No se pudo generar el consejo en este momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error al conectar con el asistente inteligente. Verifica tu conexión.";
  }
};

export const categorizeTransactionAI = async (description: string): Promise<string> => {
  try {
    const ai = getAiInstance();
    if (!ai) return "Otros"; // Fallback silencioso si no hay API Key

    const prompt = `
      Categoriza esta transacción financiera en una de estas categorías: 
      [Salario, Trading Cripto, Airbnb, Familiares, Personales, Agricultura, Inversión, Pago Deuda].
      Descripción: "${description}".
      Responde SOLO con el nombre de la categoría.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || "Otros";
  } catch (error) {
    return "Desconocido";
  }
};

export const analyzeCropLearningCurve = async (
  project: Project,
  activities: ActivityLog[]
): Promise<string> => {
  try {
    const ai = getAiInstance();
    if (!ai) {
      return "⚠️ Error: Configura tu API KEY en Vercel para ver el análisis.";
    }

    const data = JSON.stringify({
      project_name: project.name,
      variety: project.variety,
      type: project.type,
      logs: activities.map(a => `${a.date} [${a.type}]: ${a.description} (${a.notes || ''})`)
    });

    const prompt = `
      Eres un agrónomo experto analizando la bitácora de un cultivo.
      
      Datos del proyecto:
      ${data}

      Genera un reporte de "Curva de Aprendizaje" en Español (Markdown) que incluya:
      1. **Evaluación de la Variedad**: Comentarios sobre el manejo de la variedad "${project.variety}" basado en los registros.
      2. **Análisis de Riesgos e Incidentes**: Qué problemas surgieron (buscar tipos 'ISSUE' o 'Incidente') y qué tan rápido se resolvieron.
      3. **Lecciones Aprendidas**: 3 recomendaciones clave para el próximo ciclo para evitar los mismos errores.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No se pudo analizar el cultivo.";
  } catch (error) {
    return "Error al analizar bitácora.";
  }
};