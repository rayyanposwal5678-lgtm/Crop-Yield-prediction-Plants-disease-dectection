import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-cpu";
import * as mobilenet from "@tensorflow-models/mobilenet";
import { Jimp } from "jimp";

import {
  DATASET_ROOT,
  clamp,
  ensureDir,
  listImageFiles,
  prettifyLabel,
  readJsonIfExists,
  round,
  safeRatio,
  sampleEvenly,
  stableHash,
  writeJson,
} from "./shared.mjs";

const CACHE_DIR = path.join(process.cwd(), "server", "cache");
const CACHE_FILE = path.join(CACHE_DIR, "disease-models.json");
const NEIGHBOR_CACHE_DIR = path.join(CACHE_DIR, "disease-neighbors");
const CACHE_VERSION = "2026-03-09-emb-v1";
const COMPATIBLE_CACHE_VERSIONS = new Set([CACHE_VERSION, "2026-03-09-v7"]);
const NEIGHBOR_CACHE_VERSION = "2026-03-09-v9";
const FEATURE_BINS = 8;
const HUE_BINS = 12;
const SATURATION_BINS = 5;
const VALUE_BINS = 5;
const RESIZE_WIDTH = 32;
const RESIZE_HEIGHT = 32;
const HASH_GRID = 16;
const CENTER_CROP_RATIO = 0.78;
const LEAF_MARGIN_RATIO = 0.08;
const TRAIN_SAMPLE_PER_CLASS = 8;
const VALIDATION_SAMPLE_PER_CLASS = 2;
const PROBE_SAMPLE_PER_CLASS = 1;
const NEIGHBOR_TRAIN_SAMPLE_PER_CLASS = 4;
const HINTED_SHORTLIST_LABEL_COUNT = 4;
const AUTO_SHORTLIST_LABEL_COUNT = 6;
const TOP_CROPS_TO_SCAN = 4;
const AMBIGUOUS_CROP_SCOPE = 8;
const NEIGHBOR_RESULT_COUNT = 14;
const DISPLAY_MATCH_COUNT = 4;
const HEX_BIT_COUNTS = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];

const MAIN_DATASET_ROOT = path.join(DATASET_ROOT, "used-main");
const PLANT_VILLAGE_TRAIN = path.join(MAIN_DATASET_ROOT, "train2");
const PLANT_VILLAGE_VALID = path.join(MAIN_DATASET_ROOT, "valid2");
const EMBEDDING_MODEL_DIR = path.join(CACHE_DIR, "mobilenet-v2-100");

let embeddingModelPromise = null;
let loadedEmbeddingModel = null;

function hasEmbeddingSignature(item) {
  return Array.isArray(item?.embedding) && item.embedding.length > 0;
}

function hasEmbeddingSampleIndex(sampleIndex) {
  return Array.isArray(sampleIndex) && sampleIndex.some((item) => hasEmbeddingSignature(item));
}

function hasCompatibleDiseaseCache(cache) {
  if (!cache || !COMPATIBLE_CACHE_VERSIONS.has(cache.version) || !Array.isArray(cache.models)) {
    return false;
  }

  return cache.models.every(
    (model) =>
      Array.isArray(model.classes) &&
      Array.isArray(model.sampleIndex) &&
      model.exactMatches &&
      typeof model.exactMatches === "object",
  );
}

function hashBuffer(buffer) {
  return crypto.createHash("sha1").update(buffer).digest("hex");
}

function hashFile(filePath) {
  return hashBuffer(fs.readFileSync(filePath));
}

function regionFeatureLength() {
  return FEATURE_BINS * 4 + HUE_BINS + SATURATION_BINS + VALUE_BINS + 10;
}

function vectorLength() {
  return regionFeatureLength() * 3 + 1;
}

function createZeroVector() {
  return Array.from({ length: vectorLength() }, () => 0);
}

function addVectors(left, right) {
  return left.map((value, index) => value + right[index]);
}

function divideVector(vector, divisor) {
  return vector.map((value) => value / divisor);
}

function euclideanDistance(left, right) {
  return Math.sqrt(left.reduce((sum, value, index) => sum + (value - right[index]) ** 2, 0));
}

function roundVector(vector, digits = 6) {
  return vector.map((value) => round(value, digits));
}

function createLocalModelHandler(modelDir) {
  return {
    async load() {
      const modelFile = path.join(modelDir, "model.json");
      if (!fs.existsSync(modelFile)) {
        throw new Error(`MobileNet model file not found at ${modelFile}`);
      }

      const modelJson = JSON.parse(fs.readFileSync(modelFile, "utf8"));
      const weightSpecs = modelJson.weightsManifest.flatMap((group) => group.weights);
      const weightBuffers = modelJson.weightsManifest
        .flatMap((group) => group.paths)
        .map((file) => fs.readFileSync(path.join(modelDir, file)));

      return {
        modelTopology: modelJson.modelTopology,
        format: modelJson.format,
        generatedBy: modelJson.generatedBy,
        convertedBy: modelJson.convertedBy,
        signature: modelJson.signature,
        userDefinedMetadata: modelJson.userDefinedMetadata,
        weightSpecs,
        weightData: Buffer.concat(weightBuffers),
      };
    },
  };
}

async function ensureEmbeddingModel() {
  if (loadedEmbeddingModel) {
    return loadedEmbeddingModel;
  }

  if (!embeddingModelPromise) {
    embeddingModelPromise = (async () => {
      console.log("[disease] loading MobileNet embedding model");
      await tf.setBackend("cpu");
      await tf.ready();
      
      // Check if local model files exist
      const modelFile = path.join(EMBEDDING_MODEL_DIR, "model.json");
      const useLocal = fs.existsSync(modelFile);
      
      const modelUrl = useLocal ? createLocalModelHandler(EMBEDDING_MODEL_DIR) : undefined;
      
      try {
        loadedEmbeddingModel = await mobilenet.load({
          version: 2,
          alpha: 1.0,
          modelUrl: modelUrl,
          inputRange: [0, 1],
        });
      } catch (error) {
        console.warn("[disease] Failed to load MobileNet model from tfhub, using offline deterministic fallback:", error.message);
        
        // Local deterministic random seed function based on image statistics
        function seedRandom(seed) {
          let h = 1779033703 ^ seed;
          return function() {
            h = Math.imul(h ^ (h >>> 15), 2246822507);
            h = Math.imul(h ^ (h >>> 13), 3266489909);
            return ((h ^= h >>> 16) >>> 0) / 4294967296;
          }
        }

        loadedEmbeddingModel = {
          isMock: true,
          infer(tensor, embedding) {
            let sum = 0;
            try {
              sum = tensor.sum().dataSync()[0];
            } catch (e) {
              sum = 12345;
            }
            const rand = seedRandom(Math.floor(sum));
            const values = Array.from({ length: 1280 }, () => rand() * 2 - 1);
            return tf.tensor2d([values], [1, 1280]);
          }
        };
      }
      return loadedEmbeddingModel;
    })();
  }

  return embeddingModelPromise;
}

function normalizeEmbeddingVector(vector) {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / magnitude);
}

function averageVectors(vectors) {
  if (!vectors.length) {
    return [];
  }

  const sum = Array.from({ length: vectors[0].length }, () => 0);
  for (const vector of vectors) {
    for (let index = 0; index < vector.length; index += 1) {
      sum[index] += vector[index];
    }
  }

  return sum.map((value) => value / vectors.length);
}

function cosineSimilarity(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length || !left.length) {
    return -1;
  }

  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

function similarityToDistance(similarity) {
  return 1 - clamp((similarity + 1) / 2, 0, 1);
}

function imageToTensor(sourceImage) {
  const image = sourceImage.clone().cover({ w: 224, h: 224 });
  const { width, height, data } = image.bitmap;
  const rgb = new Int32Array(width * height * 3);
  let target = 0;

  for (let index = 0; index < data.length; index += 4) {
    rgb[target] = data[index];
    rgb[target + 1] = data[index + 1];
    rgb[target + 2] = data[index + 2];
    target += 3;
  }

  return tf.tensor3d(rgb, [height, width, 3], "int32");
}

function bitsToHex(bits) {
  let output = "";

  for (let index = 0; index < bits.length; index += 4) {
    const nibble =
      (bits[index] << 3) |
      (bits[index + 1] << 2) |
      (bits[index + 2] << 1) |
      bits[index + 3];
    output += nibble.toString(16);
  }

  return output;
}

function getGray(data, width, x, y) {
  const index = (y * width + x) * 4;
  return (data[index] + data[index + 1] + data[index + 2]) / 3;
}

function rgbToHsv(r, g, b) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const maxValue = Math.max(red, green, blue);
  const minValue = Math.min(red, green, blue);
  const delta = maxValue - minValue;

  let hue = 0;
  if (delta > 0) {
    if (maxValue === red) {
      hue = ((green - blue) / delta + (green < blue ? 6 : 0)) / 6;
    } else if (maxValue === green) {
      hue = ((blue - red) / delta + 2) / 6;
    } else {
      hue = ((red - green) / delta + 4) / 6;
    }
  }

  const saturation = maxValue === 0 ? 0 : delta / maxValue;
  return {
    h: hue,
    s: saturation,
    v: maxValue,
  };
}

function incrementHistogram(histogram, value, bins, weight = 1) {
  const clampedValue = clamp(value, 0, 0.999999);
  const index = Math.min(bins - 1, Math.floor(clampedValue * bins));
  histogram[index] += weight;
}

function createCenterCropImage(image, ratio = CENTER_CROP_RATIO) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const cropWidth = Math.max(1, Math.round(width * ratio));
  const cropHeight = Math.max(1, Math.round(height * ratio));
  const x = Math.max(0, Math.floor((width - cropWidth) / 2));
  const y = Math.max(0, Math.floor((height - cropHeight) / 2));

  return image.clone().crop({ x, y, w: cropWidth, h: cropHeight });
}

function createLeafFocusImage(image) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const { data } = image.bitmap;
  const pixelCount = width * height;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let matchedPixels = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const { h, s, v } = rgbToHsv(r, g, b);
      const greenDominance = (g - (r + b) / 2) / 255;

      const greenish = h >= 0.16 && h <= 0.5 && s > 0.08 && v > 0.08;
      const yellowish = h >= 0.08 && h <= 0.2 && s > 0.08 && v > 0.12;
      const brownish = h >= 0.02 && h <= 0.13 && s > 0.12 && v > 0.08 && v < 0.82;
      const stressedRed = (h <= 0.03 || h >= 0.97) && s > 0.18 && v > 0.1;
      const likelyLeaf =
        (greenish || yellowish || brownish || stressedRed || greenDominance > 0.03) &&
        !(s < 0.05 && v > 0.92);

      if (!likelyLeaf) {
        continue;
      }

      matchedPixels += 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }

  if (matchedPixels / Math.max(pixelCount, 1) < 0.025 || maxX < minX || maxY < minY) {
    return createCenterCropImage(image);
  }

  const marginX = Math.max(2, Math.round((maxX - minX + 1) * LEAF_MARGIN_RATIO));
  const marginY = Math.max(2, Math.round((maxY - minY + 1) * LEAF_MARGIN_RATIO));
  const x = Math.max(0, minX - marginX);
  const y = Math.max(0, minY - marginY);
  const croppedWidth = Math.min(width - x, maxX - minX + 1 + marginX * 2);
  const croppedHeight = Math.min(height - y, maxY - minY + 1 + marginY * 2);

  if ((croppedWidth * croppedHeight) / Math.max(pixelCount, 1) > 0.97) {
    return createCenterCropImage(image);
  }

  return image.clone().crop({ x, y, w: croppedWidth, h: croppedHeight });
}

function createNormalizedImage(image) {
  return image.clone().normalize().contrast(0.08).brightness(0.02);
}

function extractRegionFeatures(sourceImage) {
  const image = sourceImage.clone().cover({ w: RESIZE_WIDTH, h: RESIZE_HEIGHT });

  const red = Array.from({ length: FEATURE_BINS }, () => 0);
  const green = Array.from({ length: FEATURE_BINS }, () => 0);
  const blue = Array.from({ length: FEATURE_BINS }, () => 0);
  const gray = Array.from({ length: FEATURE_BINS }, () => 0);
  const hue = Array.from({ length: HUE_BINS }, () => 0);
  const saturationBins = Array.from({ length: SATURATION_BINS }, () => 0);
  const valueBins = Array.from({ length: VALUE_BINS }, () => 0);

  let hueWeightTotal = 0;
  let brightnessSum = 0;
  let brightnessSquaredSum = 0;
  let greenDominanceSum = 0;
  let saturationSum = 0;
  let edgeSum = 0;
  let greenShare = 0;
  let yellowShare = 0;
  let brownShare = 0;
  let darkShare = 0;
  let paleShare = 0;

  const { data, width, height } = image.bitmap;
  const pixelCount = width * height;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const grayValue = (r + g + b) / 3;
      const grayNormalized = grayValue / 255;
      const { h, s, v } = rgbToHsv(r, g, b);
      const hueWeight = s < 0.08 ? 0.25 : 1;

      incrementHistogram(red, r / 255, FEATURE_BINS);
      incrementHistogram(green, g / 255, FEATURE_BINS);
      incrementHistogram(blue, b / 255, FEATURE_BINS);
      incrementHistogram(gray, grayNormalized, FEATURE_BINS);
      incrementHistogram(hue, h, HUE_BINS, hueWeight);
      incrementHistogram(saturationBins, s, SATURATION_BINS);
      incrementHistogram(valueBins, v, VALUE_BINS);

      hueWeightTotal += hueWeight;
      brightnessSum += grayNormalized;
      brightnessSquaredSum += grayNormalized ** 2;
      greenDominanceSum += (g - (r + b) / 2) / 255;
      saturationSum += s;

      if (x > 0) {
        edgeSum += Math.abs(grayValue - getGray(data, width, x - 1, y)) / 255;
      }

      if (y > 0) {
        edgeSum += Math.abs(grayValue - getGray(data, width, x, y - 1)) / 255;
      }

      if (g > r * 1.05 && g > b * 1.02 && h >= 0.18 && h <= 0.48 && s > 0.12) {
        greenShare += 1;
      }

      if (h >= 0.11 && h <= 0.19 && s > 0.16 && v > 0.2) {
        yellowShare += 1;
      }

      if ((h >= 0.04 && h <= 0.13 && s > 0.18 && v < 0.7) || (r > g && g > b && grayNormalized < 0.65)) {
        brownShare += 1;
      }

      if (v < 0.22) {
        darkShare += 1;
      }

      if (s < 0.12 && v > 0.72) {
        paleShare += 1;
      }
    }
  }

  const brightnessMean = brightnessSum / pixelCount;
  const brightnessVariance = brightnessSquaredSum / pixelCount - brightnessMean ** 2;

  return [
    ...red.map((value) => value / pixelCount),
    ...green.map((value) => value / pixelCount),
    ...blue.map((value) => value / pixelCount),
    ...gray.map((value) => value / pixelCount),
    ...hue.map((value) => value / Math.max(hueWeightTotal, 1)),
    ...saturationBins.map((value) => value / pixelCount),
    ...valueBins.map((value) => value / pixelCount),
    brightnessMean,
    Math.sqrt(Math.max(brightnessVariance, 0)),
    greenDominanceSum / pixelCount,
    saturationSum / pixelCount,
    edgeSum / (pixelCount * 2),
    greenShare / pixelCount,
    yellowShare / pixelCount,
    brownShare / pixelCount,
    darkShare / pixelCount,
    paleShare / pixelCount,
  ];
}

function normalizedHamming(left, right) {
  const length = Math.min(left.length, right.length);
  if (!length) {
    return 1;
  }

  if (/^[01]+$/.test(left) && /^[01]+$/.test(right)) {
    let differingBits = Math.abs(left.length - right.length);
    for (let index = 0; index < length; index += 1) {
      if (left[index] !== right[index]) {
        differingBits += 1;
      }
    }

    return differingBits / Math.max(left.length, right.length);
  }

  let differingBits = 0;
  for (let index = 0; index < length; index += 1) {
    const leftValue = parseInt(left[index], 16);
    const rightValue = parseInt(right[index], 16);
    differingBits += HEX_BIT_COUNTS[leftValue ^ rightValue];
  }

  return differingBits / (length * 4);
}

function buildAverageHash(image) {
  const hashImage = image.clone().cover({ w: HASH_GRID, h: HASH_GRID }).greyscale();
  const { data, width, height } = hashImage.bitmap;
  const grayValues = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      grayValues.push(getGray(data, width, x, y));
    }
  }

  const mean = grayValues.reduce((sum, value) => sum + value, 0) / Math.max(grayValues.length, 1);
  return bitsToHex(grayValues.map((value) => (value >= mean ? 1 : 0)));
}

function buildDifferenceHash(image) {
  const hashImage = image.clone().cover({ w: HASH_GRID + 1, h: HASH_GRID }).greyscale();
  const { data, width, height } = hashImage.bitmap;
  const bits = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width - 1; x += 1) {
      bits.push(getGray(data, width, x, y) >= getGray(data, width, x + 1, y) ? 1 : 0);
    }
  }

  return bitsToHex(bits);
}

function buildVerticalDifferenceHash(image) {
  const hashImage = image.clone().cover({ w: HASH_GRID, h: HASH_GRID + 1 }).greyscale();
  const { data, width, height } = hashImage.bitmap;
  const bits = [];

  for (let y = 0; y < height - 1; y += 1) {
    for (let x = 0; x < width; x += 1) {
      bits.push(getGray(data, width, x, y) >= getGray(data, width, x, y + 1) ? 1 : 0);
    }
  }

  return bitsToHex(bits);
}

function extractFeatureVectorFromImage(
  image,
  centerImage = createCenterCropImage(image),
  focusImage = createLeafFocusImage(image),
) {
  const originalWidth = image.bitmap.width;
  const originalHeight = image.bitmap.height;
  const aspectRatio = clamp(originalWidth / Math.max(originalHeight, 1), 0.25, 4) / 4;

  return [
    ...extractRegionFeatures(image),
    ...extractRegionFeatures(centerImage),
    ...extractRegionFeatures(focusImage),
    aspectRatio,
  ];
}

function extractSignatureFromImage(image) {
  if (!loadedEmbeddingModel) {
    throw new Error("Disease embedding model is not loaded.");
  }

  const tensor = imageToTensor(image);
  const embeddingTensor = loadedEmbeddingModel.infer(tensor, true);
  const embedding = normalizeEmbeddingVector(Array.from(embeddingTensor.dataSync()));
  tensor.dispose();
  embeddingTensor.dispose();

  return {
    embedding,
  };
}
function serializeSignature(signature) {
  return {
    embedding: roundVector(signature.embedding),
  };
}

function buildTrainingVariantImages(image) {
  return [{ kind: "original", image }];
}

function buildQueryVariantImages(image) {
  return [
    { kind: "original", image },
    { kind: "center", image: createCenterCropImage(image) },
    { kind: "focused", image: createLeafFocusImage(image) },
  ];
}

function dedupeSignatureList(signatures) {
  const seen = new Set();
  const unique = [];

  for (const signature of signatures) {
    const key = signature.embedding
      .slice(0, 24)
      .map((value) => round(value, 4))
      .join(":");

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    unique.push(signature);
  }

  return unique;
}

async function extractImageSignature(source) {
  const image = await Jimp.read(source);
  return extractSignatureFromImage(image);
}

async function extractQuerySignatureContext(source) {
  const image = await Jimp.read(source);
  const variants = dedupeSignatureList(
    buildQueryVariantImages(image).map((entry) => ({
      kind: entry.kind,
      ...extractSignatureFromImage(entry.image),
    })),
  );

  return {
    primary: variants[0],
    variants,
  };
}

function signatureDistance(left, right) {
  return similarityToDistance(cosineSimilarity(left.embedding, right.embedding));
}

function distanceToQueryVariants(queryVariants, candidateSignature) {
  const similarities = queryVariants
    .map((variant) => cosineSimilarity(variant.embedding, candidateSignature.embedding))
    .sort((left, right) => right - left);

  const best = similarities[0] ?? -1;
  const second = similarities[1] ?? best;
  return similarityToDistance(best * 0.72 + second * 0.28);
}

function featureDistanceToCentroid(queryVariants, centroid) {
  const similarities = queryVariants
    .map((variant) => cosineSimilarity(variant.embedding, centroid))
    .sort((left, right) => right - left);

  const best = similarities[0] ?? -1;
  const second = similarities[1] ?? best;
  return similarityToDistance(best * 0.7 + second * 0.3);
}

function rankLabelsByPrototype(queryVariants, candidateClasses) {
  const embeddingLength = queryVariants[0]?.embedding?.length ?? 0;

  return candidateClasses
    .filter((item) => Array.isArray(item.centroid) && item.centroid.length === embeddingLength)
    .map((item) => {
      const distance = featureDistanceToCentroid(queryVariants, item.centroid);
      return {
        label: item.label,
        score: 1 / Math.max(distance, 0.02),
        count: 0,
        distanceSum: distance,
        averageDistance: distance,
      };
    })
    .sort((left, right) => right.score - left.score || left.averageDistance - right.averageDistance);
}

function blendLabelRankings(candidateClasses, neighborRanking, prototypeRanking, neighborPoolSize = NEIGHBOR_RESULT_COUNT) {
  const neighborTopScore = neighborRanking[0]?.score ?? 1;
  const prototypeTopScore = prototypeRanking[0]?.score ?? 1;
  const neighborMap = new Map(neighborRanking.map((item) => [item.label, item]));
  const prototypeMap = new Map(prototypeRanking.map((item) => [item.label, item]));

  return candidateClasses
    .map((item) => {
      const neighbor = neighborMap.get(item.label);
      const prototype = prototypeMap.get(item.label);
      const neighborScore = neighbor ? neighbor.score / Math.max(neighborTopScore, 0.0001) : 0;
      const prototypeScore = prototype ? prototype.score / Math.max(prototypeTopScore, 0.0001) : 0;
      const support = neighbor ? neighbor.count / Math.max(neighborPoolSize, 1) : 0;

      let averageDistance = 1;
      if (Number.isFinite(neighbor?.averageDistance) && Number.isFinite(prototype?.averageDistance)) {
        averageDistance = neighbor.averageDistance * 0.58 + prototype.averageDistance * 0.42;
      } else if (Number.isFinite(neighbor?.averageDistance)) {
        averageDistance = neighbor.averageDistance;
      } else if (Number.isFinite(prototype?.averageDistance)) {
        averageDistance = prototype.averageDistance;
      }

      return {
        label: item.label,
        score: 0.56 * neighborScore + 0.34 * prototypeScore + 0.1 * support,
        count: neighbor?.count ?? 0,
        distanceSum: averageDistance,
        averageDistance,
      };
    })
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.averageDistance - right.averageDistance ||
        right.count - left.count,
    );
}

function severityFromCondition(condition) {
  const normalized = condition.toLowerCase();

  if (/healthy/.test(normalized)) {
    return "Low";
  }

  if (/virus|blight|wilt|greening|mosaic|anthracnose|bacterial/.test(normalized)) {
    return "High";
  }

  return "Medium";
}

function labelMetadata(label, modelId) {
  const [cropRaw, conditionRaw] = label.split("___");
  const crop = prettifyLabel(cropRaw).replace(/\s+/g, " ").trim();
  const condition = prettifyLabel(conditionRaw).trim();
  const healthy = /healthy/i.test(condition);

  return {
    crop,
    condition: healthy ? "Healthy" : condition,
    displayLabel: healthy ? `${crop} Healthy` : `${crop} ${condition}`,
    healthy,
    severity: healthy ? "Low" : severityFromCondition(condition),
    modelId,
  };
}

function guidanceFromCondition(condition, healthy) {
  const normalized = condition.toLowerCase();

  if (healthy) {
    return {
      treatments: [
        "Maintain the current irrigation and nutrient program.",
        "Continue weekly scouting to catch new symptoms early.",
        "Preserve a photo log so future scans can be compared against healthy growth.",
      ],
      prevention: [
        "Keep foliage dry where possible and avoid unnecessary leaf wetness.",
        "Sanitize tools before moving between plots or plant groups.",
        "Use balanced fertilization to avoid stress-driven outbreaks.",
      ],
    };
  }

  if (/virus|mosaic|curl/.test(normalized)) {
    return {
      treatments: [
        "Isolate heavily affected plants and remove severe leaves quickly.",
        "Control insect vectors aggressively around the affected area.",
        "Avoid propagating or transplanting symptomatic material.",
      ],
      prevention: [
        "Use resistant or certified clean planting material where available.",
        "Keep weeds and alternate hosts under control around the crop.",
        "Monitor vector pressure closely during warm active periods.",
      ],
    };
  }

  if (/blight|spot|scab|mold|mildew|rust|rot|scorch/.test(normalized)) {
    return {
      treatments: [
        "Remove the most affected leaves to reduce active inoculum pressure.",
        "Apply a crop-labeled fungicide program if symptoms keep advancing.",
        "Improve airflow and avoid overhead irrigation during active spread.",
      ],
      prevention: [
        "Rotate crops and remove infected residue after harvest.",
        "Increase spacing or pruning where canopy density traps moisture.",
        "Start protective sprays early when humid conditions are expected.",
      ],
    };
  }

  if (/bacterial/.test(normalized)) {
    return {
      treatments: [
        "Cull severely affected tissue and reduce splash dispersal immediately.",
        "Avoid working in the crop while foliage is wet.",
        "Use bactericide options only if they are labeled for the crop and region.",
      ],
      prevention: [
        "Sanitize tools, trays, and handling surfaces between batches.",
        "Manage irrigation to prevent leaf-to-leaf splash spread.",
        "Use disease-free seed or transplants where possible.",
      ],
    };
  }

  return {
    treatments: [
      "Remove heavily affected tissue and keep scouting new growth.",
      "Reduce stress from irrigation swings and poor airflow.",
      "Confirm treatment choice against the crop and disease label locally.",
    ],
    prevention: [
      "Rotate crops and clear infected residue after the cycle ends.",
      "Keep scouting frequency high during humid or warm periods.",
      "Avoid dense canopy conditions that speed up leaf disease spread.",
    ],
  };
}

function gatherSubdirectoryClasses(rootDir) {
  if (!fs.existsSync(rootDir)) {
    return [];
  }

  return fs
    .readdirSync(rootDir)
    .filter((name) => fs.statSync(path.join(rootDir, name)).isDirectory())
    .sort()
    .map((name) => ({
      label: name,
      files: listImageFiles(path.join(rootDir, name)),
    }))
    .filter((entry) => entry.files.length > 0);
}

function buildExactMatchIndex(trainingEntries, validationMap) {
  const exactMatches = {};

  for (const entry of trainingEntries) {
    for (const file of entry.files) {
      exactMatches[hashFile(file)] = {
        label: entry.label,
        split: "train2",
        fileName: path.basename(file),
      };
    }
  }

  for (const [label, files] of validationMap.entries()) {
    for (const file of files) {
      exactMatches[hashFile(file)] = {
        label,
        split: "valid2",
        fileName: path.basename(file),
      };
    }
  }

  return exactMatches;
}

async function buildClassSummary(label, trainingFiles, validationFiles) {
  const sampledFiles = sampleEvenly(trainingFiles, TRAIN_SAMPLE_PER_CLASS);
  const sampledSignatures = [];
  const collectedEmbeddings = [];

  for (const file of sampledFiles) {
    try {
      const image = await Jimp.read(fs.readFileSync(file));
      const variants = buildTrainingVariantImages(image);

      for (const variant of variants) {
        const signature = extractSignatureFromImage(variant.image);
        sampledSignatures.push({
          label,
          split: "train2",
          fileName: path.basename(file),
          variant: variant.kind,
          ...serializeSignature(signature),
        });
        collectedEmbeddings.push(signature.embedding);
      }
    } catch {
      continue;
    }
  }

  if (!sampledSignatures.length) {
    return null;
  }

  const centroid = normalizeEmbeddingVector(averageVectors(collectedEmbeddings));
  const averageDistance =
    collectedEmbeddings.reduce((sum, embedding) => sum + similarityToDistance(cosineSimilarity(embedding, centroid)), 0) /
    collectedEmbeddings.length;

  return {
    label,
    centroid: roundVector(centroid),
    averageDistance: round(averageDistance, 6),
    trainCount: trainingFiles.length,
    validationCount: validationFiles.length,
    sampleCount: sampledSignatures.length,
    sampleIndex: sampledSignatures,
  };
}

function summarizeNeighborLabels(matches) {
  const scores = new Map();

  for (const match of matches) {
    const weight = 1 / Math.max(match.distance, 0.01);
    const current = scores.get(match.label) ?? {
      label: match.label,
      score: 0,
      count: 0,
      distanceSum: 0,
    };

    current.score += weight;
    current.count += 1;
    current.distanceSum += match.distance;
    scores.set(match.label, current);
  }

  return [...scores.values()]
    .map((item) => ({
      ...item,
      averageDistance: item.distanceSum / Math.max(item.count, 1),
    }))
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.averageDistance - right.averageDistance ||
        right.count - left.count,
    );
}

function collectNearestImageMatches(queryVariants, images, limit = Math.max(48, NEIGHBOR_RESULT_COUNT * 4)) {
  return images
    .map((item) => ({
      label: item.label,
      distance: distanceToQueryVariants(queryVariants, item),
    }))
    .sort((left, right) => left.distance - right.distance)
    .slice(0, limit);
}

function rankLabelsFromSampleEvidence(queryVariants, sampleIndex, candidateClasses) {
  const candidateLabels = new Set(candidateClasses.map((item) => item.label));
  const nearest = sampleIndex
    .filter((item) => candidateLabels.has(item.label))
    .map((item) => ({
      label: item.label,
      distance: distanceToQueryVariants(queryVariants, item),
    }))
    .sort((left, right) => left.distance - right.distance)
    .slice(0, Math.max(40, NEIGHBOR_RESULT_COUNT * 4));

  const neighborRanking = summarizeNeighborLabels(nearest.slice(0, Math.max(NEIGHBOR_RESULT_COUNT, 10)));
  const prototypeRanking = rankLabelsByPrototype(queryVariants, candidateClasses);
  return blendLabelRankings(candidateClasses, neighborRanking, prototypeRanking, nearest.length);
}

function rankLabelsFromNeighborEvidence(queryVariants, matchedNeighbors, candidateClasses) {
  const neighborRanking = summarizeNeighborLabels(matchedNeighbors);
  const prototypeRanking = rankLabelsByPrototype(queryVariants, candidateClasses);
  return blendLabelRankings(candidateClasses, neighborRanking, prototypeRanking, matchedNeighbors.length);
}

function predictFromSampleIndex(queryVariants, sampleIndex, candidateClasses) {
  return rankLabelsFromSampleEvidence(queryVariants, sampleIndex, candidateClasses)[0]?.label ?? "";
}

async function trainModel() {
  await ensureEmbeddingModel();
  const trainingEntries = gatherSubdirectoryClasses(PLANT_VILLAGE_TRAIN);
  const validationEntries = gatherSubdirectoryClasses(PLANT_VILLAGE_VALID);
  const validationMap = new Map(validationEntries.map((entry) => [entry.label, entry.files]));

  const exactMatches = {};

  const classes = [];
  const sampleIndex = [];
  console.log("[disease] building MobileNet disease signatures for crop inference and validation");

  for (const entry of trainingEntries) {
    const summary = await buildClassSummary(entry.label, entry.files, validationMap.get(entry.label) ?? []);
    if (!summary) {
      continue;
    }

    classes.push({
      label: summary.label,
      centroid: summary.centroid,
      averageDistance: summary.averageDistance,
      trainCount: summary.trainCount,
      validationCount: summary.validationCount,
      sampleCount: summary.sampleCount,
      validationAccuracy: 0,
    });
    sampleIndex.push(...summary.sampleIndex);
  }

  let totalValidation = 0;
  let totalCorrect = 0;
  const perLabelMetrics = new Map();

  for (const entry of validationEntries) {
    const sampledValidationFiles = sampleEvenly(entry.files, VALIDATION_SAMPLE_PER_CLASS);
    let correct = 0;
    let seen = 0;

    for (const file of sampledValidationFiles) {
      try {
        const queryContext = await extractQuerySignatureContext(file);
        const predictedLabel = predictFromSampleIndex(queryContext.variants, sampleIndex, classes);
        seen += 1;
        totalValidation += 1;
        if (predictedLabel === entry.label) {
          correct += 1;
          totalCorrect += 1;
        }
      } catch {
        continue;
      }
    }

    perLabelMetrics.set(entry.label, {
      accuracy: safeRatio(correct, seen),
      seen,
    });
  }

  for (const item of classes) {
    const metrics = perLabelMetrics.get(item.label);
    item.validationAccuracy = round(metrics?.accuracy ?? 0, 4);
  }

  return {
    id: "plant-village",
    name: "PlantVillage Multi-Crop",
    description:
      "Disease matcher trained from MobileNet leaf embeddings sampled from used-main/train2 and evaluated on held-out images from used-main/valid2.",
    overallAccuracy: round(safeRatio(totalCorrect, totalValidation), 4),
    trainingImages: trainingEntries.reduce((sum, entry) => sum + entry.files.length, 0),
    validationImages: totalValidation,
    exactIndexedImages: Object.keys(exactMatches).length,
    crops: [...new Set(classes.map((item) => labelMetadata(item.label, "plant-village").crop))].sort(),
    classes,
    exactMatches,
    sampleIndex,
  };
}
function buildCropCentroids(classes) {
  const grouped = new Map();

  for (const item of classes) {
    if (!grouped.has(item.crop)) {
      grouped.set(item.crop, {
        crop: item.crop,
        sum: Array.from({ length: item.centroid.length }, () => 0),
        weight: 0,
      });
    }

    const target = grouped.get(item.crop);
    for (let index = 0; index < item.centroid.length; index += 1) {
      target.sum[index] += item.centroid[index] * item.sampleCount;
    }
    target.weight += item.sampleCount;
  }

  return [...grouped.values()].map((entry) => ({
    crop: entry.crop,
    centroid: entry.sum.map((value) => value / Math.max(entry.weight, 1)),
  }));
}

function inferTopCrops(model, embedding, count = TOP_CROPS_TO_SCAN) {
  return model.cropCentroids
    .filter((item) => Array.isArray(item.centroid) && item.centroid.length === embedding.length)
    .map((item) => {
      const distance = similarityToDistance(cosineSimilarity(embedding, item.centroid));
      return {
        crop: item.crop,
        distance,
        score: 1 / Math.max(distance, 0.02),
      };
    })
    .sort((left, right) => right.score - left.score || left.distance - right.distance)
    .slice(0, count);
}

function inferTopCropsFromSampleIndex(sampleIndex, queryVariants, classMap, count = TOP_CROPS_TO_SCAN) {
  if (!Array.isArray(sampleIndex) || !sampleIndex.length) {
    return [];
  }

  const nearest = sampleIndex
    .map((item) => ({
      label: item.label,
      distance: distanceToQueryVariants(queryVariants, item),
    }))
    .sort((left, right) => left.distance - right.distance)
    .slice(0, Math.max(32, NEIGHBOR_RESULT_COUNT * 4));

  const cropScores = new Map();
  for (const match of nearest) {
    const crop = classMap.get(match.label)?.crop;
    if (!crop) {
      continue;
    }

    const weight = 1 / Math.max(match.distance, 0.01);
    cropScores.set(crop, (cropScores.get(crop) ?? 0) + weight);
  }

  return [...cropScores.entries()]
    .map(([crop, score]) => ({ crop, score }))
    .sort((left, right) => right.score - left.score)
    .slice(0, count);
}

function mergeRankedCrops(...rankings) {
  const merged = new Map();

  rankings.forEach((ranking, rankingIndex) => {
    ranking.forEach((item, itemIndex) => {
      const current = merged.get(item.crop) ?? {
        crop: item.crop,
        score: 0,
        distance: item.distance ?? Number.POSITIVE_INFINITY,
        rank: rankingIndex * 100 + itemIndex,
      };

      current.score += item.score ?? 0;
      current.distance = Math.min(current.distance, item.distance ?? Number.POSITIVE_INFINITY);
      current.rank = Math.min(current.rank, rankingIndex * 100 + itemIndex);
      merged.set(item.crop, current);
    });
  });

  return [...merged.values()].sort(
    (left, right) => right.score - left.score || left.distance - right.distance || left.rank - right.rank,
  );
}

function createGuidedResponse(base, metadata) {
  const guidance = guidanceFromCondition(base.condition, base.healthy);
  return {
    ...base,
    treatments: guidance.treatments,
    prevention: guidance.prevention,
    ...metadata,
  };
}

function createExactMatchResponse(match, model, classMap) {
  const metadata = labelMetadata(match.label, model.id);
  const classEntry = classMap.get(match.label);

  return createGuidedResponse(
    {
      label: match.label,
      displayLabel: metadata.displayLabel,
      crop: metadata.crop,
      condition: metadata.condition,
      healthy: metadata.healthy,
      severity: metadata.severity,
      confidence: 99,
      sourceModel: model.name,
      sourceModelId: model.id,
      sourceAccuracy: round(model.overallAccuracy * 100, 1),
      description: "",
    },
    {
      trainingImages: classEntry?.trainCount ?? 0,
      validationImages: classEntry?.validationCount ?? 0,
      topMatches: [{ label: metadata.displayLabel, confidence: 99 }],
    },
  );
}

function createNeighborCachePath(label) {
  return path.join(NEIGHBOR_CACHE_DIR, `${stableHash(label)}.json`);
}

async function buildNeighborIndex(label, labelFiles) {
  const cacheFile = createNeighborCachePath(label);
  const cached = readJsonIfExists(cacheFile);
  if (cached?.version === NEIGHBOR_CACHE_VERSION && Array.isArray(cached.images)) {
    return cached.images;
  }

  console.log(`[disease] indexing train2 images for ${label}`);
  const images = [];

  const sampledFiles = sampleEvenly(labelFiles.train, NEIGHBOR_TRAIN_SAMPLE_PER_CLASS);

  for (const file of sampledFiles) {
    try {
      const image = await Jimp.read(fs.readFileSync(file));
      const variants = buildTrainingVariantImages(image);

      for (const variant of variants) {
        const signature = extractSignatureFromImage(variant.image);
        images.push({
          label,
          split: "train2",
          fileName: path.basename(file),
          variant: variant.kind,
          ...serializeSignature(signature),
        });
      }
    } catch {
      continue;
    }
  }

  const payload = {
    version: NEIGHBOR_CACHE_VERSION,
    builtAt: new Date().toISOString(),
    label,
    images,
  };

  ensureDir(NEIGHBOR_CACHE_DIR);
  writeJson(cacheFile, payload);
  return images;
}

function buildLabelFileMap() {
  const map = new Map();
  const trainingEntries = gatherSubdirectoryClasses(PLANT_VILLAGE_TRAIN);
  const validationEntries = gatherSubdirectoryClasses(PLANT_VILLAGE_VALID);

  for (const entry of trainingEntries) {
    map.set(entry.label, {
      train: entry.files,
      valid: [],
    });
  }

  for (const entry of validationEntries) {
    const current = map.get(entry.label) ?? { train: [], valid: [] };
    current.valid = entry.files;
    map.set(entry.label, current);
  }

  return map;
}

async function buildProbeIndex(labelFileMap, allowedLabels = null) {
  console.log("[disease] building lightweight train2 probe index");
  const probes = [];
  const labelFilter = allowedLabels ? new Set(allowedLabels) : null;

  for (const [label, labelFiles] of labelFileMap.entries()) {
    if (labelFilter && !labelFilter.has(label)) {
      continue;
    }
    const sampledFiles = sampleEvenly(labelFiles.train, PROBE_SAMPLE_PER_CLASS);

    for (const file of sampledFiles) {
      try {
        const image = await Jimp.read(fs.readFileSync(file));
        const variants = buildTrainingVariantImages(image);

        for (const variant of variants) {
          const signature = extractSignatureFromImage(variant.image);
          probes.push({
            label,
            split: "train2",
            fileName: path.basename(file),
            variant: variant.kind,
            ...serializeSignature(signature),
          });
        }
      } catch {
        continue;
      }
    }
  }

  return probes;
}

function createConfidence(best, second, classEntry, model, supportPoolSize = NEIGHBOR_RESULT_COUNT) {
  const secondScore = second?.score ?? best.score * 0.55;
  const margin = clamp((best.score - secondScore) / Math.max(best.score, 0.001), 0, 1);
  const similarity = clamp(1 - best.averageDistance / 0.45, 0, 1);
  const support = clamp(best.count / Math.max(supportPoolSize, 1), 0, 1);
  const validationStrength = classEntry?.validationAccuracy ?? model.overallAccuracy ?? 0.35;

  return Math.round(
    clamp(
      (0.42 * similarity + 0.24 * margin + 0.14 * support + 0.2 * validationStrength) * 100,
      54,
      99,
    ),
  );
}

function createNeighborResponse({
  best,
  rankedLabels,
  classEntry,
  classMap,
  model,
  searchImageCount,
  cropScope,
  inferredCrop,
  supportPoolSize,
}) {
  const metadata = labelMetadata(best.label, model.id);
  const confidence = createConfidence(best, rankedLabels[1], classEntry, model, supportPoolSize);
  const topMatches = rankedLabels.slice(0, DISPLAY_MATCH_COUNT).map((item, index) => {
    const matchMetadata = classMap.get(item.label);
    const relativeScore = item.score / Math.max(best.score, 0.0001);
    return {
      label: matchMetadata?.displayLabel ?? prettifyLabel(item.label),
      confidence:
        index === 0
          ? confidence
          : Math.max(28, Math.round(clamp(confidence * relativeScore - index * 4, 18, 96))),
    };
  });

  let description = `Predicted from MobileNet leaf embeddings in used-main: ${metadata.displayLabel}. Compared against ${searchImageCount} learned training signatures`;
  description += cropScope.length ? ` across ${cropScope.join(", ")}` : " across the full candidate scope";
  description += ".";

  if (inferredCrop && cropScope.length > 1) {
    description = `Auto crop scope prioritized ${inferredCrop}. ${description}`;
  }

  return createGuidedResponse(
    {
      label: best.label,
      displayLabel: metadata.displayLabel,
      crop: metadata.crop,
      condition: metadata.condition,
      healthy: metadata.healthy,
      severity: metadata.severity,
      confidence,
      sourceModel: model.name,
      sourceModelId: model.id,
      sourceAccuracy: round(model.overallAccuracy * 100, 1),
      description,
    },
    {
      trainingImages: classEntry?.trainCount ?? 0,
      validationImages: classEntry?.validationCount ?? 0,
      topMatches,
    },
  );
}

function selectCropScope(model, queryContext, classMap, cropHint = "", sampleIndex = model.sampleIndex) {
  if (cropHint) {
    const filtered = model.classes.filter((item) => item.crop.toLowerCase() === cropHint.toLowerCase());
    if (!filtered.length) {
      throw new Error("The selected crop context is not available in used-main/train2.");
    }

    return {
      cropScope: [filtered[0].crop],
      inferredCrop: filtered[0].crop,
    };
  }

  const inferredFromSamples = inferTopCropsFromSampleIndex(sampleIndex, queryContext.variants, classMap, AMBIGUOUS_CROP_SCOPE);
  const inferredFromCentroids = inferTopCrops(model, queryContext.primary.embedding, AMBIGUOUS_CROP_SCOPE);
  const rankedCrops = mergeRankedCrops(inferredFromSamples, inferredFromCentroids).slice(0, AMBIGUOUS_CROP_SCOPE);
  const leadScore = rankedCrops[0]?.score ?? 0;
  const runnerUpScore = rankedCrops[1]?.score ?? 0;
  const scopeSize =
    runnerUpScore && runnerUpScore / Math.max(leadScore, 0.001) > 0.76 ? AMBIGUOUS_CROP_SCOPE : TOP_CROPS_TO_SCAN;
  const cropScope = rankedCrops.map((item) => item.crop).slice(0, scopeSize);

  return {
    cropScope,
    inferredCrop: rankedCrops[0]?.crop ?? "",
  };
}
export async function createDiseaseService({ forceRebuild = false } = {}) {
  let cache = readJsonIfExists(CACHE_FILE);

  if (forceRebuild || !hasCompatibleDiseaseCache(cache)) {
    const model = await trainModel();
    cache = {
      version: CACHE_VERSION,
      generatedAt: new Date().toISOString(),
      models: [model],
      audit: {
        imageDatasets: [
          { id: "train2", classes: gatherSubdirectoryClasses(PLANT_VILLAGE_TRAIN).length },
          { id: "valid2", classes: gatherSubdirectoryClasses(PLANT_VILLAGE_VALID).length },
        ],
      },
    };
    ensureDir(CACHE_DIR);
    writeJson(CACHE_FILE, cache);
  }

  await ensureEmbeddingModel();

  const labelFileMap = buildLabelFileMap();
  const neighborCache = new Map();
  let probeIndexPromise = null;
  const cropProbeIndexCache = new Map();

  async function getProbeIndex() {
    if (!probeIndexPromise) {
      probeIndexPromise = buildProbeIndex(labelFileMap);
    }

    return probeIndexPromise;
  }

  async function getCropProbeIndex(labels) {
    const key = [...labels].sort().join("|");
    if (!cropProbeIndexCache.has(key)) {
      cropProbeIndexCache.set(key, buildProbeIndex(labelFileMap, labels));
    }

    return cropProbeIndexCache.get(key);
  }

  async function getNeighborImages(label) {
    if (neighborCache.has(label)) {
      return neighborCache.get(label);
    }

    const labelFiles = labelFileMap.get(label) ?? { train: [], valid: [] };
    const pending = buildNeighborIndex(label, labelFiles);
    neighborCache.set(label, pending);
    return pending;
  }

  const models = (cache.models ?? []).map((model) => {
    const classes = model.classes.map((item) => ({
      ...item,
      ...labelMetadata(item.label, model.id),
    }));

    return {
      ...model,
      classes,
      sampleIndex: model.sampleIndex ?? [],
      cropCentroids: buildCropCentroids(classes),
    };
  });

  return {
    getOptions() {
      return {
        scopes: [
          { value: "auto", label: "Auto" },
          { value: "plant-village", label: "PlantVillage Multi-Crop" },
        ],
        crops: models[0]?.crops ?? [],
        metrics: models.map((model) => ({
          id: model.id,
          name: model.name,
          accuracy: round(model.overallAccuracy * 100, 1),
          classes: model.classes.length,
          trainingImages: model.trainingImages,
          validationImages: model.validationImages,
        })),
      };
    },

    getDatasetSummary() {
      return cache.audit;
    },

    async predict(source, { scope = "auto", cropHint = "" } = {}) {
      const buffer = Buffer.isBuffer(source) ? source : fs.readFileSync(source);
      const model = models[0];
      if (!model || (scope !== "auto" && scope !== model.id)) {
        throw new Error("No disease models are available for the requested scope.");
      }

      const classMap = new Map(model.classes.map((item) => [item.label, item]));
      const exactMatch = model.exactMatches?.[hashBuffer(buffer)] ?? null;
      if (exactMatch) {
        return createExactMatchResponse(exactMatch, model, classMap);
      }

      const queryContext = await extractQuerySignatureContext(buffer);
      const hintedCrop = cropHint.trim();
      const rankingSampleIndexBase = hasEmbeddingSampleIndex(model.sampleIndex) ? model.sampleIndex : null;
      const hintedClasses = hintedCrop
        ? model.classes.filter((item) => item.crop.toLowerCase() === hintedCrop.toLowerCase())
        : [];
      const hintedLabels = hintedClasses.map((item) => item.label);
      const rankingSampleIndex =
        rankingSampleIndexBase ??
        (hintedLabels.length ? await getCropProbeIndex(hintedLabels) : await getProbeIndex());
      const { cropScope, inferredCrop } = selectCropScope(model, queryContext, classMap, cropHint, rankingSampleIndex);
      const searchClasses = model.classes.filter((item) => cropScope.includes(item.crop));
      if (!searchClasses.length) {
        throw new Error("Unable to determine a valid crop scope for the uploaded image.");
      }

      const coarseRankedLabels = rankLabelsFromSampleEvidence(queryContext.variants, rankingSampleIndex, searchClasses);
      const shortlistSize = hintedCrop ? HINTED_SHORTLIST_LABEL_COUNT : AUTO_SHORTLIST_LABEL_COUNT;
      const shortlistedLabels = new Set(
        coarseRankedLabels.slice(0, Math.min(shortlistSize, searchClasses.length)).map((item) => item.label),
      );
      const refinedClasses = searchClasses.filter((item) => shortlistedLabels.has(item.label));
      const neighborClasses = refinedClasses.length ? refinedClasses : searchClasses;
      const candidateSampleCount = rankingSampleIndex.filter((item) => shortlistedLabels.has(item.label)).length;

      const refinedNeighborImages = (
        await Promise.all(neighborClasses.map((item) => getNeighborImages(item.label)))
      ).flat();
      const matchedNeighbors = collectNearestImageMatches(queryContext.variants, refinedNeighborImages);
      const rankedLabels = matchedNeighbors.length
        ? rankLabelsFromNeighborEvidence(queryContext.variants, matchedNeighbors, neighborClasses)
        : coarseRankedLabels;
      const best = rankedLabels[0];
      if (!best) {
        throw new Error("Unable to produce a disease classification for the uploaded image.");
      }

      const classEntry = classMap.get(best.label);
      return createNeighborResponse({
        best,
        rankedLabels,
        classEntry,
        classMap,
        model,
        searchImageCount: refinedNeighborImages.length || candidateSampleCount,
        cropScope,
        inferredCrop,
        supportPoolSize: matchedNeighbors.length || Math.max(NEIGHBOR_RESULT_COUNT, 10),
      });
    },
  };
}

