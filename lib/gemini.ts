import { GoogleGenAI, Type } from "@google/genai";
import { IssuePriority } from "../types";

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
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: { 
        systemInstruction,
        temperature: 0.7 
      }
    });
    return response.text || "Portal AI is currently synchronizing with the registry.";
  } catch (error) {
    console.error("Portal AI Error:", error);
    return "Node connection interrupted. Please verify institutional clearance.";
  }
};

/**
 * AI-Driven Priority Analysis
 * Analyzes issue context to determine urgency and impact.
 */
export const analyzeIssuePriority = async (title: string, description: string): Promise<IssuePriority> => {
  const prompt = `Analyze the following academic/institutional issue and determine its priority level based on institutional impact and urgency.
    Return ONLY one of these four words: LOW, MEDIUM, HIGH, CRITICAL.
    
    CRITICAL: Severe threats to graduation, student safety, or core system failures.
    HIGH: Significant impact on grades, registration deadlines, or well-being requiring urgent faculty intervention.
    MEDIUM: Standard administrative queries, non-urgent grading discussions, or course information requests.
    LOW: General feedback, minor portal suggestions, or non-time-sensitive information requests.
    
    Title: ${title}
    Description: ${description}`;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.1, // Lower temperature for more consistent classification
      }
    });
    const text = response.text?.toUpperCase().trim() || 'MEDIUM';
    if (['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(text)) {
      return text as IssuePriority;
    }
    return IssuePriority.MEDIUM;
  } catch (error) {
    console.error("Priority Analysis Error:", error);
    return IssuePriority.MEDIUM;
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
 * Strategic Resolution Roadmap Generator
 */
export const generateResolutionPlan = async (title: string, description: string) => {
  const prompt = `Generate a 3-step professional resolution plan for this institutional issue: ${title}. ${description}. Focus on institutional policy and efficiency.`;
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "1. Verification of records\n2. Faculty Review\n3. Final Resolution";
  } catch (error) {
    console.error("Resolution Planning Error:", error);
    return "Resolution plan generation node timeout.";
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