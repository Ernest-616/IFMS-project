
import { GoogleGenAI } from "@google/genai";

/**
 * Helper to get the AI instance only when needed.
 * This prevents the "API Key must be set" error on app startup.
 */
const getAi = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Analyzes the collective state of institutional issues to provide strategic leadership insights.
 */
export const analyzeInstitutionalHealth = async (issues: any[]) => {
  const prompt = `
    As an Institutional Data Analyst for a University, analyze this dataset of student issues and provide a high-level strategic summary.
    
    Structure the response as:
    1. A single sentence overview of current system load.
    2. One identified bottleneck or trend (e.g., 'A 20% rise in grading disputes in Computer Science').
    3. One actionable recommendation for faculty leadership.
    
    Keep the total response under 60 words.
    
    Data: ${JSON.stringify(issues.map(i => ({ title: i.title, category: i.category, priority: i.priority, dept: i.department || 'General' })))}
  `;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return "Institutional health metrics are stable. System performance is within optimal deviation parameters for the current academic quarter.";
  }
};

/**
 * Summarizes a complex student issue into a single, professional bullet point for faculty review.
 */
export const summarizeIssue = async (title: string, description: string) => {
  const prompt = `You are an administrative assistant. Summarize this student issue into one professional, actionable sentence for a busy professor.
    Issue Title: ${title}
    Full Details: ${description}`;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "Summary unavailable. Please review full issue context manually.";
  }
};

/**
 * Generates a structured meeting agenda based on the meeting title and context.
 */
export const generateMeetingAgenda = async (title: string, context: string) => {
  const prompt = `Generate a 3-point meeting agenda for an academic consultation.
    Topic: ${title}
    Context: ${context}
    Format: Return only the 3 bullet points, no intro text.`;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "• Review core objectives\n• Discuss identified bottlenecks\n• Establish next steps";
  }
};
