// src/index.js
// CLI entry point: reads a products JSON file, generates a description for each,
// and writes the results to output/descriptions.json
//
// Usage:
//   node src/index.js                 -> uses data/products.json
//   node src/index.js path/to/file.json
//   npm run demo                      -> uses data/products.sample.json

import "dotenv/config";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { generateDescription, MODEL } from "./generate.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error(
      "❌ ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key."
    );
    process.exit(1);
  }

  const inputArg = process.argv[2] || "data/products.json";
  const inputPath = resolve(projectRoot, inputArg);

  let products;
  try {
    products = JSON.parse(await readFile(inputPath, "utf8"));
  } catch (err) {
    console.error(`❌ Could not read products file at ${inputPath}`);
    console.error(err.message);
    process.exit(1);
  }

  if (!Array.isArray(products)) {
    console.error("❌ The products file must contain a JSON array of products.");
    process.exit(1);
  }

  console.log(`🛍️  Generating descriptions for ${products.length} product(s) using ${MODEL}\n`);

  const results = [];
  for (const [i, product] of products.entries()) {
    const label = product.name || `Product ${i + 1}`;
    process.stdout.write(`(${i + 1}/${products.length}) ${label} ... `);
    try {
      const description = await generateDescription(product);
      results.push({ input: product, ...description });
      console.log("✅");
    } catch (err) {
      console.log("⚠️  failed");
      console.error(`   ${err.message}`);
      results.push({ input: product, error: err.message });
    }
    // Be gentle on rate limits between calls.
    await sleep(400);
  }

  const outDir = resolve(projectRoot, "output");
  await mkdir(outDir, { recursive: true });
  const outPath = resolve(outDir, "descriptions.json");
  await writeFile(outPath, JSON.stringify(results, null, 2), "utf8");

  const ok = results.filter((r) => !r.error).length;
  console.log(`\n📄 Saved ${ok}/${results.length} descriptions to output/descriptions.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
