
export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  rainProbability: number;
  windSpeed: number;
  precipitation: number;
  location: string;
  timestamp: number;
}

export interface CropPrice {
  name: string;
  price: string;
  trend: 'up' | 'down' | 'stable';
  change: string;
}

export interface FeatureResponse {
  title: string;
  farmer_problem: string;
  gemini_3_analysis: string;
  actionable_advice: string;
  risk_level: 'Low' | 'Medium' | 'High';
  cost_impact: 'Low' | 'Medium' | 'High';
  market_data?: {
    current_price: string;
    forecast: string;
  };
}

export enum ToolkitFeature {
  PEST_DISEASE = 'Pest & Disease Detection',
  WEATHER = 'Weather Intelligence',
  CROP_SELECTION = 'Smart Crop Selection',
  MARKET = 'Market Decision Helper',
  DROUGHT = 'Drought Advisory',
  FLOOD = 'Flood Advisory',
  FERTILIZER = 'Fertilizer Planner',
  EMERGENCY = 'Emergency Mode'
}
