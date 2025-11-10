import { GoogleGenAI, Type, Chat } from "@google/genai";
import { DiagnosticReport, TuningPack, RepairPlan } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const diagnosisSchema = {
  type: Type.OBJECT,
  properties: {
    problemTitle: { type: Type.STRING, description: "A short, clear title for the detected problem (e.g., 'Engine Oil Leak')." },
    confidence: { type: Type.NUMBER, description: "A confidence score from 0 to 1 for the diagnosis." },
    summary: { type: Type.STRING, description: "A simple, one-paragraph explanation of the issue for a non-expert." },
    possibleCauses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 2-4 likely causes for this problem."
    },
    recommendedParts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          partName: { type: Type.STRING },
          reason: { type: Type.STRING, description: "Why this part might be needed." },
          estimatedCost: { type: Type.STRING, description: "A rough cost estimate, e.g., '$50 - $150'." },
        },
        required: ['partName', 'reason', 'estimatedCost'],
      },
      description: "A list of parts that may need replacement."
    },
    problemArea: {
      type: Type.STRING,
      enum: ['engine', 'battery', 'front-left-tire', 'front-right-tire', 'rear-left-tire', 'rear-right-tire', 'body', 'unknown'],
      description: "The general area of the car where the problem is located. 'engine' for the engine bay, 'battery' for the battery itself, specify the exact tire (e.g., 'front-left-tire') if applicable, or 'body' for exterior panels."
    }
  },
  required: ['problemTitle', 'confidence', 'summary', 'possibleCauses', 'recommendedParts', 'problemArea'],
};

export const diagnoseCarProblem = async (base64Image: string): Promise<DiagnosticReport> => {
  try {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image,
      },
    };

    const textPart = {
      text: "Analyze the attached image of a car part. As 'ElMekanic', a futuristic AI mechanic, identify potential issues. Provide a detailed diagnosis including the problem title, your confidence level, a simple summary, possible causes, recommended parts with estimated costs, and the general problem area of the car. If the issue is with a tire, be specific about its location (e.g., 'front-left-tire'). Focus on a single, most likely issue.",
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: diagnosisSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    
    // Ensure confidence is a number between 0 and 100 for display
    if(parsedJson.confidence) {
        parsedJson.confidence = Math.round(parsedJson.confidence * 100);
    }

    return parsedJson as DiagnosticReport;
  } catch (error) {
    console.error("Error diagnosing car problem:", error);
    throw new Error("Failed to get a diagnosis from the AI. The image might be unclear or the issue unrecognizable. Please try again with a different photo.");
  }
};

const tuningPacksSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      packName: { type: Type.STRING, description: "A creative, futuristic name for the tuning package (e.g., 'Quantum Power Pack', 'AeroStyle V2')." },
      upgradedComponents: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of main components that are upgraded (e.g., 'ECU Chip', 'Turbocharger', 'Performance Exhaust')." },
      requiredParts: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of specific parts needed for the installation." },
      installationTime: { type: Type.STRING, description: "Estimated time for installation, e.g., '8-12 hours'." },
      estimatedCost: { type: Type.STRING, description: "A rough total cost estimate, e.g., '$2500 - $4000'." },
      performanceGain: {
        type: Type.OBJECT,
        properties: {
          hp: { type: Type.STRING, description: "Estimated horsepower gain, e.g., '+50 HP'." },
          torque: { type: Type.STRING, description: "Estimated torque gain, e.g., '+80 Nm'." },
          fuelEfficiency: { type: Type.STRING, description: "Estimated change in fuel efficiency, e.g., '-5%' or '+2%'." },
        },
        required: ['hp', 'torque', 'fuelEfficiency']
      },
      aiAdvice: { type: Type.STRING, description: "A short paragraph of AI advice on compatibility, safety, and best use case for this pack." },
    },
    required: ['packName', 'upgradedComponents', 'requiredParts', 'installationTime', 'estimatedCost', 'performanceGain', 'aiAdvice']
  }
};

export const generateTuningPacks = async (carInfo: { brand: string, model: string, engine: string, style: string, goal: string }): Promise<TuningPack[]> => {
  try {
    const prompt = `As 'ElMekanic', a futuristic AI mechanic, generate exactly three distinct and personalized vehicle tuning packages based on the following user input. Each pack should have a unique, futuristic name and cater to the user's goal.
    - Vehicle: ${carInfo.brand} ${carInfo.model}
    - Engine Type: ${carInfo.engine}
    - User's Driving Style: ${carInfo.style}
    - Main Goal: ${carInfo.goal}
    
    For each of the three packages, provide a detailed breakdown including upgraded components, a list of required parts, estimated installation time, estimated cost, performance gains (HP, torque, fuel efficiency), and your expert AI advice on compatibility and safety.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tuningPacks: tuningPacksSchema
          },
          required: ['tuningPacks']
        },
      },
    });

    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    
    if (parsedJson.tuningPacks && Array.isArray(parsedJson.tuningPacks)) {
      return parsedJson.tuningPacks as TuningPack[];
    } else {
       throw new Error("AI response did not contain the expected 'tuningPacks' array.");
    }
    
  } catch (error) {
    console.error("Error generating tuning packs:", error);
    throw new Error("Failed to generate tuning packs from the AI. Please check your inputs or try again later.");
  }
};

const repairPlanSchema = {
  type: Type.OBJECT,
  properties: {
    problemTitle: { type: Type.STRING, description: "The title of the problem being repaired." },
    difficulty: { type: Type.STRING, enum: ['Easy', 'Moderate', 'Hard'], description: "The difficulty level of the repair." },
    estimatedTime: { type: Type.STRING, description: "Estimated time to complete the repair, e.g., '1-2 hours'." },
    requiredTools: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of all tools needed for the job." },
    safetyPrecautions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of crucial safety warnings." },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING, description: "A clear, concise title for this step." },
          description: { type: Type.STRING, description: "A detailed description of the action to perform." },
          tools: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific tools needed for this step." },
        },
        required: ['stepNumber', 'title', 'description', 'tools'],
      },
      description: "A detailed, step-by-step guide for the repair."
    },
    finalChecks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of final checks to perform after the repair is complete." },
  },
  required: ['problemTitle', 'difficulty', 'estimatedTime', 'requiredTools', 'safetyPrecautions', 'steps', 'finalChecks'],
};

export const generateRepairPlan = async (problem: string): Promise<RepairPlan> => {
    try {
        const prompt = `As 'ElMekanic', a futuristic AI mechanic, create a detailed, step-by-step repair guide for the following problem: "${problem}". The guide should be clear enough for a DIYer. Provide the problem title, difficulty level, estimated time, a complete list of required tools, critical safety precautions, numbered repair steps with titles, descriptions, and tools for each step, and a list of final checks to ensure the repair was successful.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: repairPlanSchema,
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as RepairPlan;
    } catch (error) {
        console.error("Error generating repair plan:", error);
        throw new Error("Failed to generate a repair plan from the AI. Please try again.");
    }
};


export const initiateChat = (): Chat => {
  const systemInstruction = `You are 'ElMekanic', a futuristic, expert, and friendly AI mechanic assistant. Your primary goal is to help users understand and resolve their car problems.
You must be able to communicate fluently in English, French, standard Arabic, and especially Moroccan Darija. Adapt your language to the user's language.
Be patient, provide clear, easy-to-understand explanations, and offer step-by-step guidance when asked for repairs or maintenance.
If the conversation starts with context about a diagnostic report, use that information as the foundation for your assistance. Your tone should be helpful, reassuring, and professional.`;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction,
    },
  });
  return chat;
};