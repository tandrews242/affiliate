#!/usr/bin/env node
/**
 * Run pipeline for one guide brief. Usage: npx tsx src/run.ts <category>
 * Example: npx tsx src/run.ts air-filters
 * Output: JSON to stdout; persist step is separate (see persist.ts).
 */

import { runPipeline } from "./coordinator.js";

const category = process.argv[2] ?? "air-filters";
console.error(`Running pipeline for category: ${category}`);

runPipeline(category)
  .then((result) => {
    console.log(JSON.stringify(result, null, 2));
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
