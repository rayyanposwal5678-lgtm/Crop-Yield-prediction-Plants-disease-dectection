import { createDiseaseService } from './server/disease-service.mjs';

async function run() {
  console.log('[test] instantiating disease service...');
  try {
    const start = Date.now();
    const service = await createDiseaseService();
    console.log(`[test] disease service created successfully in ${Date.now() - start}ms!`);
    console.log('[test] options:', service.getOptions());
    process.exit(0);
  } catch (err) {
    console.error('[test] disease service instantiation failed:', err);
    process.exit(1);
  }
}
run();
