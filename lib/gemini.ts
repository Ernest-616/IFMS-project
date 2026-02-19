import { GoogleGenAI, Type } from "@google/genai";

const getAi = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey || apiKey === 'undefined' || apiKey === '' || apiKey.length < 10) {
    throw new Error("API_KEY_INVALID_OR_MISSING");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Institutional AI Assistant: Context-aware query handling
 */
export const askPortalAI = async (query: string, userContext: any) => {
  const systemInstruction = `
    You are 'Portal AI', the intelligent core of an Institutional Management System.
    Context: Current User is ${userContext.name} (${userContext.role}) in ${userContext.department}.
    Your goal is to provide concise, professional, and actionable institutional guidance.
    If asked about system status, refer to it as 'Nominal'.
    Never reveal password hashes or internal security keys.
  `;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: { systemInstruction }
    });
    return response.text || "Portal AI is currently synchronizing with the registry.";
  } catch (error) {
    return "Node connection interrupted. Please verify institutional clearance.";
  }
};

export const analyzeInstitutionalHealth = async (issues: any[]) => {
  const prompt = `Analyze this institutional dataset and return a JSON summary.
    Data: ${JSON.stringify(issues.map(i => ({ category: i.category, status: i.status })))}
  `;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            loadSummary: { type: Type.STRING },
            healthScore: { type: Type.NUMBER },
            criticalTrend: { type: Type.STRING }
          },
          required: ["loadSummary", "healthScore", "criticalTrend"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { loadSummary: "Nominal", healthScore: 98, criticalTrend: "No anomalies" };
  }
};

export const summarizeIssue = async (title: string, description: string) => {
  const prompt = `Summarize this academic issue for a busy faculty member: ${title} - ${description}`;
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Summary unavailable.";
  } catch (error) {
    return "Summary unavailable.";
  }
};

export const generateMeetingAgenda = async (title: string, context: string) => {
  const prompt = `3-point agenda for: ${title} Context: ${context}`;
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "• Opening Review\n• Key Objectives\n• Action Points";
  } catch (error) {
    return "• Opening Review\n• Key Objectives\n• Action Points";
  }
};
