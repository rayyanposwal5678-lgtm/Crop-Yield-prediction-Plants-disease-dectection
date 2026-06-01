export interface YieldOptionsResponse {
  categorical: {
    cropTypes: string[];
    soilTypes: string[];
    regions: string[];
    seasons: string[];
    irrigationTypes: string[];
  };
  numeric: Record<string, { min: number; max: number; default: number }>;
  defaults: {
    cropType: string;
    soilType: string;
    region: string;
    season: string;
    irrigationType: string;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    soilPh: number;
    soilMoisture: number;
    organicCarbon: number;
    temperature: number;
    humidity: number;
    rainfall: number;
    sunlightHours: number;
    windSpeed: number;
    altitude: number;
    fertilizerUsed: number;
    pesticideUsed: number;
  };
  metrics: {
    rmse: number;
    mae: number;
    rSquared: number;
    trainingRows: number;
    validationRows: number;
  };
}

export interface YieldPredictionRequest {
  cropType: string;
  soilType: string;
  region: string;
  season: string;
  irrigationType: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  soilPh: number;
  soilMoisture: number;
  organicCarbon: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  sunlightHours: number;
  windSpeed: number;
  altitude: number;
  fertilizerUsed: number;
  pesticideUsed: number;
}

export interface YieldPredictionResponse {
  predictedYield: number;
  confidence: number;
  soilHealthScore: number;
  climateFitScore: number;
  yearlyTrend: Array<{ year: string; yield: number }>;
  factorImpact: Array<{ factor: string; score: number }>;
  explanation: string;
  nearestMatches: Array<{
    cropType: string;
    season: string;
    region: string;
    yield: number;
    distance: number;
  }>;
  dataSources: {
    primaryDataset: string;
  };
}

export interface DiseaseOptionsResponse {
  scopes: Array<{ value: string; label: string }>;
  crops: string[];
  metrics: Array<{
    id: string;
    name: string;
    accuracy: number;
    classes: number;
    trainingImages: number;
    validationImages: number;
  }>;
}

export interface DiseasePredictionResponse {
  label: string;
  displayLabel: string;
  crop: string;
  condition: string;
  healthy: boolean;
  severity: "Low" | "Medium" | "High";
  confidence: number;
  sourceModel: string;
  sourceModelId: string;
  sourceAccuracy: number;
  description: string;
  treatments: string[];
  prevention: string[];
  trainingImages: number;
  validationImages: number;
  topMatches: Array<{ label: string; confidence: number }>;
}

async function requestJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload ? String(payload.error) : "Request failed.";
    throw new Error(message);
  }

  return payload as T;
}

export function fetchYieldOptions() {
  return requestJson<YieldOptionsResponse>("/api/yield/options");
}

export function predictYield(payload: YieldPredictionRequest) {
  return requestJson<YieldPredictionResponse>("/api/yield/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function fetchDiseaseOptions() {
  return requestJson<DiseaseOptionsResponse>("/api/disease/options");
}

export function predictDisease(formData: FormData) {
  return requestJson<DiseasePredictionResponse>("/api/disease/predict", {
    method: "POST",
    body: formData,
  });
}
