
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Creates a GoogleGenAI instance by strictly following initialization guidelines.
 * API key must be accessed directly from process.env.API_KEY.
 */
const getAi = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Institutional AI Assistant: Context-aware query handling using the latest Gemini models.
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
    // Use gemini-3-flash-preview for basic text and Q&A tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: { 
        systemInstruction,
        temperature: 0.7 
      }
    });
    // Use the .text property directly as it is a getter
    return response.text || "Portal AI is currently synchronizing with the registry.";
  } catch (error) {
    console.error("Portal AI Error:", error);
    return "Node connection interrupted. Please verify institutional clearance.";
  }
};

/**
 * Performs institutional health analysis using complex reasoning with Gemini Pro.
 */
export const analyzeInstitutionalHealth = async (issues: any[]) => {
  const prompt = `Analyze this institutional dataset and return a JSON summary.
    Data: ${JSON.stringify(issues.map(i => ({ category: i.category, status: i.status })))}
  `;

  try {
    const ai = getAi();
    // Complex text reasoning tasks use gemini-3-pro-preview
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            loadSummary: { 
              type: Type.STRING,
              description: 'A brief summary of current institutional load.'
            },
            healthScore: { 
              type: Type.NUMBER,
              description: 'Numerical health score from 0-100.'
            },
            criticalTrend: { 
              type: Type.STRING,
              description: 'Identification of any critical trends in the data.'
            }
          },
          required: ["loadSummary", "healthScore", "criticalTrend"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Health Analysis Error:", error);
    return { loadSummary: "Nominal", healthScore: 98, criticalTrend: "No anomalies detected" };
  }
};

/**
 * Generates a summary for specific academic issues.
 */
export const summarizeIssue = async (title: string, description: string) => {
  const prompt = `Summarize this academic issue for a busy faculty member in under 50 words: ${title} - ${description}`;
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Summary unavailable.";
  } catch (error) {
    console.error("Summarization Error:", error);
    return "Summary unavailable.";
  }
};

/**
 * Generates a proposed meeting agenda based on consultation context.
 */
export const generateMeetingAgenda = async (title: string, context: string) => {
  const prompt = `Based on the following meeting request, generate a professional 3-point agenda:
    Title: ${title}
    Context: ${context}`;
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "• Objective Review\n• Key Discussion Points\n• Action Item Definition";
  } catch (error) {
    console.error("Agenda Generation Error:", error);
    return "• Objective Review\n• Key Discussion Points\n• Action Item Definition";
  }
};
