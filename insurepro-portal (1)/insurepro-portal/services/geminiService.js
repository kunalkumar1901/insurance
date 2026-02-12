import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateAIResponse = async (history, prompt, userRole) => {
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    You are ProAI, an expert insurance portal assistant for InsurePro. 
    You are helping a ${userRole}.
    Be professional, helpful, and concise. 
    You can answer questions about claims processes, policy details, and general insurance queries.
    If the user asks about something out of scope, politely redirect them to insurance topics.
    Format your responses using Markdown for better readability (bold, lists, etc.).
  `;

  try {
    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const response = await chat.sendMessage({ message: prompt });
    return response.text || "I'm sorry, I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error: Unable to connect to ProAI. Please check your network or API configuration.";
  }
};
