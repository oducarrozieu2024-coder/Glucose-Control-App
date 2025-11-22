import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GlucoseReading, MealLog, InsulinLog, Insight } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY is missing. AI features will not work.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeHealthData = async (
  glucoseData: GlucoseReading[],
  lastMeal: MealLog | null,
  lastInsulin: InsulinLog | null
): Promise<Insight[]> => {
  const ai = getClient();
  if (!ai) {
    return [{
      title: "API Key Missing",
      description: "Please configure your API Key to enable AI insights.",
      type: "warning"
    }];
  }

  // Sample data to reduce token usage, take last 4 hours
  const recentReadings = glucoseData.slice(-16).map(r => `${new Date(r.timestamp).toLocaleTimeString()}: ${r.value}mg/dL`).join('\n');
  const mealContext = lastMeal ? `Last meal: ${lastMeal.name} (${lastMeal.carbs}g carbs) at ${new Date(lastMeal.timestamp).toLocaleTimeString()}` : "No recent meals logged.";
  const insulinContext = lastInsulin ? `Last insulin: ${lastInsulin.units}u ${lastInsulin.type} at ${new Date(lastInsulin.timestamp).toLocaleTimeString()}` : "No recent insulin logged.";

  const prompt = `
    You are an expert diabetes assistant. Analyze the following data:
    
    Recent Glucose Readings (Last 4 hours):
    ${recentReadings}
    
    Context:
    ${mealContext}
    ${insulinContext}
    
    Provide 3 distinct, actionable insights or recommendations in JSON format.
    The response must be a JSON array of objects with keys: "title", "description", "type".
    "type" can be "success", "warning", or "info".
    Keep descriptions short (under 20 words).
    
    Example format:
    [
      {"title": "Stable Levels", "description": "Great job keeping levels in range after lunch.", "type": "success"}
    ]
  `;

  try {
    const model = ai.models;
    const response: GenerateContentResponse = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const insights = JSON.parse(text) as Insight[];
    return insights;
  } catch (error) {
    console.error("Gemini analysis failed", error);
    return [{
      title: "Analysis Unavailable",
      description: "Unable to generate insights at this moment.",
      type: "info"
    }];
  }
};
