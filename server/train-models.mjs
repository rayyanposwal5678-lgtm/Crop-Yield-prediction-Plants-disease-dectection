import { createDiseaseService } from "./disease-service.mjs";
import { createYieldService } from "./yield-service.mjs";

console.log("[train] rebuilding model artifacts");

const yieldService = await createYieldService();
const diseaseService = await createDiseaseService({ forceRebuild: true });

console.log("[train] yield metrics", yieldService.getOptions().metrics);
console.log("[train] disease metrics", diseaseService.getOptions().metrics);
