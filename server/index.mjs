import path from "node:path";

import express from "express";
import multer from "multer";

import { createDiseaseService } from "./disease-service.mjs";
import { createYieldService } from "./yield-service.mjs";

const PORT = Number(process.env.PORT || 8787);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

async function startServer() {
  console.log("[server] loading yield and disease services");
  const [yieldService, diseaseService] = await Promise.all([
    createYieldService(),
    createDiseaseService(),
  ]);

  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_request, response) => {
    response.json({
      ok: true,
      port: PORT,
      services: {
        yield: true,
        disease: true,
      },
    });
  });

  app.get("/api/datasets/summary", (_request, response) => {
    response.json({
      yield: yieldService.getDatasetSummary(),
      disease: diseaseService.getDatasetSummary(),
    });
  });

  app.get("/api/yield/options", (_request, response) => {
    response.json(yieldService.getOptions());
  });

  app.post("/api/yield/predict", (request, response) => {
    try {
      const prediction = yieldService.predict(request.body ?? {});
      response.json(prediction);
    } catch (error) {
      response.status(400).json({
        error: error instanceof Error ? error.message : "Yield prediction failed.",
      });
    }
  });

  app.get("/api/disease/options", (_request, response) => {
    response.json(diseaseService.getOptions());
  });


  app.post("/api/disease/predict", upload.single("image"), async (request, response) => {
    try {
      if (!request.file?.buffer) {
        response.status(400).json({ error: "An image file is required." });
        return;
      }

      const prediction = await diseaseService.predict(request.file.buffer, {
        scope: String(request.body?.scope || "auto"),
        cropHint: String(request.body?.cropHint || ""),
      });
      response.json(prediction);
    } catch (error) {
      response.status(400).json({
        error: error instanceof Error ? error.message : "Disease prediction failed.",
      });
    }
  });

  const distDir = path.join(process.cwd(), "dist");
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_request, response) => {
    response.sendFile(path.join(distDir, "index.html"));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[server] listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("[server] startup failed", error);
  process.exitCode = 1;
});




