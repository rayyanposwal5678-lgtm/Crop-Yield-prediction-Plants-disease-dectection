import fs from "node:fs";
import path from "node:path";

import {
  DATASET_ROOT,
  average,
  clamp,
  median,
  mode,
  parseCsvFile,
  round,
  safeNumber,
  stableHash,
  stdDev,
} from "./shared.mjs";

const PRIMARY_DATASET = path.join(DATASET_ROOT, "used-main", "cropp-yield.csv");

const NUMERIC_FIELDS = [
  "nitrogen",
  "phosphorus",
  "potassium",
  "soilPh",
  "soilMoisture",
  "organicCarbon",
  "temperature",
  "humidity",
  "rainfall",
  "sunlightHours",
  "windSpeed",
  "altitude",
  "fertilizerUsed",
  "pesticideUsed",
];

const CATEGORICAL_FIELDS = ["cropType", "soilType", "region", "season", "irrigationType"];

const NUMERIC_WEIGHTS = {
  nitrogen: 1.15,
  phosphorus: 1.05,
  potassium: 1.05,
  soilPh: 1.1,
  soilMoisture: 1.0,
  organicCarbon: 0.9,
  temperature: 1.1,
  humidity: 0.85,
  rainfall: 1.2,
  sunlightHours: 0.85,
  windSpeed: 0.55,
  altitude: 0.6,
  fertilizerUsed: 0.8,
  pesticideUsed: 0.55,
};

const CATEGORICAL_WEIGHTS = {
  cropType: 2.8,
  soilType: 1.25,
  region: 0.7,
  season: 1.05,
  irrigationType: 0.7,
};

const FIELD_MAP = {
  N: "nitrogen",
  P: "phosphorus",
  K: "potassium",
  Soil_pH: "soilPh",
  Soil_Moisture: "soilMoisture",
  Soil_Type: "soilType",
  Organic_Carbon: "organicCarbon",
  Temperature: "temperature",
  Humidity: "humidity",
  Rainfall: "rainfall",
  Sunlight_Hours: "sunlightHours",
  Wind_Speed: "windSpeed",
  Region: "region",
  Altitude: "altitude",
  Season: "season",
  Crop_Type: "cropType",
  Irrigation_Type: "irrigationType",
  Fertilizer_Used: "fertilizerUsed",
  Pesticide_Used: "pesticideUsed",
  Crop_Yield_ton_per_hectare: "yield",
};

function mapPrimaryRow(rawRow) {
  const row = {};

  for (const [sourceField, targetField] of Object.entries(FIELD_MAP)) {
    if (targetField === "yield") {
      row[targetField] = safeNumber(rawRow[sourceField]);
      continue;
    }

    if (NUMERIC_FIELDS.includes(targetField)) {
      row[targetField] = safeNumber(rawRow[sourceField]);
    } else {
      row[targetField] = String(rawRow[sourceField]).trim();
    }
  }

  row.id = stableHash(JSON.stringify(row));
  return row;
}

function buildNumericStats(rows) {
  return NUMERIC_FIELDS.reduce((accumulator, field) => {
    const values = rows.map((row) => row[field]);
    accumulator[field] = {
      min: Math.min(...values),
      max: Math.max(...values),
      mean: average(values),
      median: median(values),
      stdDev: stdDev(values),
    };
    return accumulator;
  }, {});
}

function rowDistance(left, right, fieldStats) {
  let distance = 0;

  for (const field of NUMERIC_FIELDS) {
    const deviation = fieldStats[field].stdDev || 1;
    const delta = (left[field] - right[field]) / deviation;
    distance += NUMERIC_WEIGHTS[field] * delta * delta;
  }

  for (const field of CATEGORICAL_FIELDS) {
    if (left[field] !== right[field]) {
      distance += CATEGORICAL_WEIGHTS[field];
    }
  }

  return Math.sqrt(distance);
}

function createQuantileProfile(rows) {
  const sorted = [...rows].sort((left, right) => right.yield - left.yield);
  const sliceSize = Math.max(40, Math.floor(sorted.length * 0.3));
  const highPerformingRows = sorted.slice(0, sliceSize);

  const profile = {};
  for (const field of NUMERIC_FIELDS) {
    profile[field] = median(highPerformingRows.map((row) => row[field]));
  }

  return profile;
}

function similarityScore(value, target, stats) {
  const spread = Math.max((stats.max - stats.min) * 0.25, stats.stdDev, 0.1);
  return clamp(1 - Math.abs(value - target) / spread, 0, 1);
}

function createDatasetAuditEntry(filePath, role) {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const rows = parseCsvFile(filePath);
  return {
    file: path.basename(filePath),
    role,
    rows: rows.length,
    columns: Object.keys(rows[0] ?? {}),
  };
}

export async function createYieldService() {
  const primaryRows = parseCsvFile(PRIMARY_DATASET).map(mapPrimaryRow);
  const split = primaryRows.reduce(
    (accumulator, row) => {
      const bucket = parseInt(stableHash(row.id).slice(0, 8), 16) % 10;
      if (bucket < 8) {
        accumulator.training.push(row);
      } else {
        accumulator.validation.push(row);
      }
      return accumulator;
    },
    { training: [], validation: [] },
  );

  const trainingRows = split.training;
  const validationRows = split.validation;
  const numericStats = buildNumericStats(trainingRows);

  const cropRows = new Map();
  for (const row of trainingRows) {
    if (!cropRows.has(row.cropType)) {
      cropRows.set(row.cropType, []);
    }
    cropRows.get(row.cropType).push(row);
  }

  const cropProfiles = new Map();
  for (const [cropType, rows] of cropRows.entries()) {
    cropProfiles.set(cropType, createQuantileProfile(rows));
  }

  const options = {
    categorical: {
      cropTypes: [...new Set(primaryRows.map((row) => row.cropType))].sort(),
      soilTypes: [...new Set(primaryRows.map((row) => row.soilType))].sort(),
      regions: [...new Set(primaryRows.map((row) => row.region))].sort(),
      seasons: [...new Set(primaryRows.map((row) => row.season))].sort(),
      irrigationTypes: [...new Set(primaryRows.map((row) => row.irrigationType))].sort(),
    },
    numeric: NUMERIC_FIELDS.reduce((accumulator, field) => {
      accumulator[field] = {
        min: round(numericStats[field].min, 2),
        max: round(numericStats[field].max, 2),
        default: round(numericStats[field].median, 2),
      };
      return accumulator;
    }, {}),
    defaults: {
      cropType: "Rice",
      soilType: mode(primaryRows.map((row) => row.soilType)),
      region: mode(primaryRows.map((row) => row.region)),
      season: mode(primaryRows.map((row) => row.season)),
      irrigationType: mode(primaryRows.map((row) => row.irrigationType)),
      nitrogen: round(numericStats.nitrogen.median, 0),
      phosphorus: round(numericStats.phosphorus.median, 0),
      potassium: round(numericStats.potassium.median, 0),
      soilPh: round(numericStats.soilPh.median, 1),
      soilMoisture: round(numericStats.soilMoisture.median, 0),
      organicCarbon: round(numericStats.organicCarbon.median, 2),
      temperature: round(numericStats.temperature.median, 1),
      humidity: round(numericStats.humidity.median, 0),
      rainfall: round(numericStats.rainfall.median, 0),
      sunlightHours: round(numericStats.sunlightHours.median, 1),
      windSpeed: round(numericStats.windSpeed.median, 1),
      altitude: round(numericStats.altitude.median, 0),
      fertilizerUsed: round(numericStats.fertilizerUsed.median, 0),
      pesticideUsed: round(numericStats.pesticideUsed.median, 1),
    },
  };

  const evaluatePrediction = (input) => {
    const scopedRows = cropRows.get(input.cropType) ?? trainingRows;
    const seasonRows = scopedRows.filter((row) => row.season === input.season);
    const searchPool = seasonRows.length >= 60 ? seasonRows : scopedRows;

    const neighbours = searchPool
      .map((row) => ({
        row,
        distance: rowDistance(input, row, numericStats),
      }))
      .sort((left, right) => left.distance - right.distance)
      .slice(0, 18);

    const weightedYield = neighbours.reduce((sum, item) => {
      const weight = 1 / (item.distance + 0.08);
      return sum + item.row.yield * weight;
    }, 0);
    const totalWeight = neighbours.reduce((sum, item) => sum + 1 / (item.distance + 0.08), 0);

    return {
      predictedYield: weightedYield / totalWeight,
      neighbours,
      candidateCount: searchPool.length,
    };
  };

  const validationErrors = validationRows.map((row) => {
    const prediction = evaluatePrediction(row);
    return Math.abs(row.yield - prediction.predictedYield);
  });

  const squaredErrors = validationRows.map((row) => {
    const prediction = evaluatePrediction(row);
    return (row.yield - prediction.predictedYield) ** 2;
  });

  const rmse = Math.sqrt(average(squaredErrors));
  const mae = average(validationErrors);
  const validationMean = average(validationRows.map((row) => row.yield));
  const ssResidual = squaredErrors.reduce((sum, value) => sum + value, 0);
  const ssTotal = validationRows.reduce((sum, row) => sum + (row.yield - validationMean) ** 2, 0);
  const rSquared = ssTotal ? 1 - ssResidual / ssTotal : 0;

  return {
    getOptions() {
      return {
        ...options,
        metrics: {
          rmse: round(rmse, 2),
          mae: round(mae, 2),
          rSquared: round(rSquared, 3),
          trainingRows: trainingRows.length,
          validationRows: validationRows.length,
        },
      };
    },

    getDatasetSummary() {
      return {
        audit: [createDatasetAuditEntry(PRIMARY_DATASET, "yield-model")].filter(Boolean),
      };
    },

    predict(payload) {
      const input = {
        cropType: String(payload.cropType).trim(),
        soilType: String(payload.soilType).trim(),
        region: String(payload.region).trim(),
        season: String(payload.season).trim(),
        irrigationType: String(payload.irrigationType).trim(),
        nitrogen: safeNumber(payload.nitrogen),
        phosphorus: safeNumber(payload.phosphorus),
        potassium: safeNumber(payload.potassium),
        soilPh: safeNumber(payload.soilPh),
        soilMoisture: safeNumber(payload.soilMoisture),
        organicCarbon: safeNumber(payload.organicCarbon),
        temperature: safeNumber(payload.temperature),
        humidity: safeNumber(payload.humidity),
        rainfall: safeNumber(payload.rainfall),
        sunlightHours: safeNumber(payload.sunlightHours),
        windSpeed: safeNumber(payload.windSpeed),
        altitude: safeNumber(payload.altitude),
        fertilizerUsed: safeNumber(payload.fertilizerUsed),
        pesticideUsed: safeNumber(payload.pesticideUsed),
      };

      const prediction = evaluatePrediction(input);
      const profile = cropProfiles.get(input.cropType) ?? createQuantileProfile(trainingRows);
      const neighbourYields = prediction.neighbours.map((item) => item.row.yield);
      const neighbourhoodSpread = stdDev(neighbourYields);
      const meanDistance = average(prediction.neighbours.map((item) => item.distance));
      const yieldConsistency = clamp(1 - neighbourhoodSpread / Math.max(prediction.predictedYield, 1), 0, 1);
      const distanceConfidence = clamp(1 / (1 + meanDistance), 0, 1);
      const modelFit = clamp(1 - rmse / 25, 0.25, 0.95);
      const coverage = clamp(prediction.candidateCount / 400, 0.2, 1);
      const confidence = Math.round(
        clamp(
          (0.35 * distanceConfidence + 0.3 * yieldConsistency + 0.2 * modelFit + 0.15 * coverage) * 100,
          58,
          97,
        ),
      );

      const soilHealthScore = Math.round(
        average([
          similarityScore(input.nitrogen, profile.nitrogen, numericStats.nitrogen),
          similarityScore(input.phosphorus, profile.phosphorus, numericStats.phosphorus),
          similarityScore(input.potassium, profile.potassium, numericStats.potassium),
          similarityScore(input.soilPh, profile.soilPh, numericStats.soilPh),
          similarityScore(input.soilMoisture, profile.soilMoisture, numericStats.soilMoisture),
          similarityScore(input.organicCarbon, profile.organicCarbon, numericStats.organicCarbon),
        ]) * 100,
      );

      const climateFitScore = Math.round(
        average([
          similarityScore(input.temperature, profile.temperature, numericStats.temperature),
          similarityScore(input.humidity, profile.humidity, numericStats.humidity),
          similarityScore(input.rainfall, profile.rainfall, numericStats.rainfall),
          similarityScore(input.sunlightHours, profile.sunlightHours, numericStats.sunlightHours),
          similarityScore(input.windSpeed, profile.windSpeed, numericStats.windSpeed),
          similarityScore(input.altitude, profile.altitude, numericStats.altitude),
        ]) * 100,
      );

      return {
        predictedYield: round(prediction.predictedYield, 2),
        confidence,
        soilHealthScore,
        climateFitScore,
        yearlyTrend: prediction.neighbours.slice(0, 6).map((item, index) => ({
          year: `Match ${index + 1}`,
          yield: round(item.row.yield, 2),
        })),
        factorImpact: [
          {
            factor: "Nitrogen",
            score: Math.round(similarityScore(input.nitrogen, profile.nitrogen, numericStats.nitrogen) * 100),
          },
          {
            factor: "Phosphorus",
            score: Math.round(similarityScore(input.phosphorus, profile.phosphorus, numericStats.phosphorus) * 100),
          },
          {
            factor: "Potassium",
            score: Math.round(similarityScore(input.potassium, profile.potassium, numericStats.potassium) * 100),
          },
          {
            factor: "Moisture",
            score: Math.round(
              average([
                similarityScore(input.soilMoisture, profile.soilMoisture, numericStats.soilMoisture),
                similarityScore(input.rainfall, profile.rainfall, numericStats.rainfall),
              ]) * 100,
            ),
          },
          {
            factor: "Climate",
            score: climateFitScore,
          },
        ],
        explanation: `Prediction generated only from nearest matches inside used-main/cropp-yield.csv using ${prediction.neighbours.length} closest rows from ${prediction.candidateCount} candidate records.`,
        nearestMatches: prediction.neighbours.slice(0, 3).map((item) => ({
          cropType: item.row.cropType,
          season: item.row.season,
          region: item.row.region,
          yield: round(item.row.yield, 2),
          distance: round(item.distance, 3),
        })),
        dataSources: {
          primaryDataset: path.basename(PRIMARY_DATASET),
        },
      };
    },
  };
}
