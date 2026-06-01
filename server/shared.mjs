import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";

export const PROJECT_ROOT = process.cwd();
export const DATASET_ROOT = path.join(PROJECT_ROOT, "datasets");

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function average(values) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function median(values) {
  if (!values.length) {
    return 0;
  }

  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
}

export function stdDev(values) {
  if (values.length <= 1) {
    return 1;
  }

  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance) || 1;
}

export function mode(values) {
  if (!values.length) {
    return "";
  }

  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  let topValue = values[0];
  let topCount = 0;
  for (const [value, count] of counts.entries()) {
    if (count > topCount) {
      topValue = value;
      topCount = count;
    }
  }

  return topValue;
}

export function parseCsvFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return parse(raw, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  });
}

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function listImageFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  return fs
    .readdirSync(dirPath)
    .filter((name) => /\.(jpg|jpeg|png|webp)$/i.test(name))
    .sort()
    .map((name) => path.join(dirPath, name));
}

export function sampleEvenly(items, maxCount) {
  if (items.length <= maxCount) {
    return [...items];
  }

  const step = items.length / maxCount;
  const sampled = [];

  for (let index = 0; index < maxCount; index += 1) {
    sampled.push(items[Math.floor(index * step)]);
  }

  return sampled;
}

export function stableHash(input) {
  return crypto.createHash("sha1").update(String(input)).digest("hex");
}

export function deterministicSplit(items, ratio, keySelector = (item) => String(item)) {
  const threshold = Math.floor(clamp(ratio, 0.05, 0.95) * 1000);
  const training = [];
  const validation = [];

  for (const item of items) {
    const hash = stableHash(keySelector(item));
    const bucket = parseInt(hash.slice(0, 8), 16) % 1000;

    if (bucket < threshold) {
      training.push(item);
    } else {
      validation.push(item);
    }
  }

  if (!training.length && validation.length) {
    training.push(validation.shift());
  }

  if (!validation.length && training.length > 1) {
    validation.push(training.pop());
  }

  return { training, validation };
}

export function safeNumber(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function safeRatio(part, total) {
  if (!total) {
    return 0;
  }

  return part / total;
}

export function prettifyLabel(value) {
  return String(value)
    .replace(/___/g, " ")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\(\s*/g, "(")
    .replace(/\s*\)/g, ")")
    .replace(/\s*,\s*/g, ", ")
    .trim();
}
