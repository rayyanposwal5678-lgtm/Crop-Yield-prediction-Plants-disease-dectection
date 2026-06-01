import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-cpu';
import * as mobilenet from '@tensorflow-models/mobilenet';

async function run() {
  console.log('[test] initializing tf and loading mobilenet...');
  try {
    await tf.setBackend('cpu');
    await tf.ready();
    const start = Date.now();
    const model = await mobilenet.load({
      version: 2,
      alpha: 1.0,
      inputRange: [0, 1]
    });
    console.log(`[test] mobilenet loaded successfully in ${Date.now() - start}ms!`);
    process.exit(0);
  } catch (err) {
    console.error('[test] mobilenet load failed:', err);
    process.exit(1);
  }
}
run();
