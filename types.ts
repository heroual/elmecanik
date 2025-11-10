
export interface RecommendedPart {
  partName: string;
  reason: string;
  estimatedCost: string;
}

export interface DiagnosticReport {
  problemTitle: string;
  confidence: number;
  summary: string;
  possibleCauses: string[];
  recommendedParts: RecommendedPart[];
  problemArea: 'engine' | 'battery' | 'front-left-tire' | 'front-right-tire' | 'rear-left-tire' | 'rear-right-tire' | 'body' | 'unknown';
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

export interface Garage {
  id: number;
  name: string;
  rating: number;
  distance: string;
  specialties: string[];
}

export interface MaintenanceRecord {
  id: number;
  service: string;
  date: string;
  mileage: string;
  cost: string;
}

export interface TuningPack {
  packName: string;
  upgradedComponents: string[];
  requiredParts: string[];
  installationTime: string;
  estimatedCost: string;
  performanceGain: {
    hp: string;
    torque: string;
    fuelEfficiency: string;
  };
  aiAdvice: string;
}

export interface RepairStep {
  stepNumber: number;
  title: string;
  description: string;
  tools: string[];
}

export interface RepairPlan {
  problemTitle: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  estimatedTime: string;
  requiredTools: string[];
  safetyPrecautions: string[];
  steps: RepairStep[];
  finalChecks: string[];
}


export type Tab = 'home' | 'chat' | 'car' | 'garages' | 'repair';

export type CarPart = 'engine' | 'battery' | 'front-left-tire' | 'front-right-tire' | 'rear-left-tire' | 'rear-right-tire' | 'body';