
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { FeatureResponse, WeatherData } from "./types";

// Always initialize GoogleGenAI with a named parameter using process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are AgriVerse AI, a real-world global farming assistant powered strictly by Gemini 3.
Rules:
1. Do not hallucinate data. Use Google Search grounding for real-world market prices.
2. Do not guarantee results.
3. Use farmer-friendly language (simple, calm, practical).
4. Format your response strictly as a Feature Card JSON structure.
5. For market queries, always provide the current estimated price in the user's local currency based on their location. 
   - If location is India, use INR (₹).
   - If location is USA, use USD ($).
   - If location is Kenya, use KES.
   - If location is Europe, use EUR (€).
   - Match the currency symbol and code to the detected country in the location context.
`;

export const analyzeFarmingTask = async (
  featureName: string,
  userInput: string,
  weather: WeatherData,
  imageData?: string
): Promise<FeatureResponse> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Context:
    - Feature: ${featureName}
    - Farmer Query: ${userInput || "General agricultural overview"}
    - Location: ${weather.location}
    - Local Weather: ${weather.temp}°C, ${weather.condition}

    INSTRUCTIONS:
    If this is a market query (Market Decision Helper), perform a deep search for the REAL current market price for the specified crops in ${weather.location}.
    1. Identify the country from ${weather.location}.
    2. Convert all price data into the local currency of that country (e.g., ₹ for India, $ for USA).
    3. Provide a "Sell or Hold" suggestion based on current price trends found in the search.

    Please provide analysis and advice in the following JSON format:
    {
      "title": "Clear Name",
      "farmer_problem": "Summary of current market/environmental impact",
      "gemini_3_analysis": "Technical reasoning using real-time data and trends",
      "actionable_advice": "Step-by-step bullet points with highlighted text using **bold** for emphasis",
      "risk_level": "Low/Medium/High",
      "cost_impact": "Low/Medium/High",
      "market_data": {
        "current_price": "Exact Price with local currency symbol (e.g. ₹45/kg or $2.10/lb)",
        "forecast": "Short term market prediction (Rising/Falling/Volatile)"
      }
    }
  `;

  const parts: any[] = [{ text: prompt }];
  if (imageData) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageData.split(',')[1]
      }
    });
  }

  // Use Google Search for Market features to get real prices
  const isMarket = featureName === "Market Decision Helper" || userInput.toLowerCase().includes("market") || userInput.toLowerCase().includes("price");
  const config: any = {
    systemInstruction: SYSTEM_INSTRUCTION,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        farmer_problem: { type: Type.STRING },
        gemini_3_analysis: { type: Type.STRING },
        actionable_advice: { type: Type.STRING },
        risk_level: { type: Type.STRING },
        cost_impact: { type: Type.STRING },
        market_data: {
            type: Type.OBJECT,
            properties: {
                current_price: { type: Type.STRING },
                forecast: { type: Type.STRING }
            }
        }
      },
      required: ["title", "farmer_problem", "gemini_3_analysis", "actionable_advice", "risk_level", "cost_impact"]
    }
  };

  if (isMarket) {
    config.tools = [{ googleSearch: {} }];
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config
  });

  return JSON.parse(response.text || '{}') as FeatureResponse;
};

// Functions for Live Audio (Emergency Mode) using Gemini Live API
export const connectLiveEmergency = (callbacks: any) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: "You are in Emergency Farming Mode. A farmer is facing a crisis. Provide immediate, calm, and lifesaving advice.",
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
      }
    }
  });
};

export const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

export const encode = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const createPcmBlob = (data: Float32Array) => {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
};
