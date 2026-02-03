#!/usr/bin/env node
/**
 * Interactive content pipeline runner. Usage: npm run generate (from repo root)
 * Uses @clack/prompts for a clean terminal UI.
 */

const { join } = require("path");
const { spawn } = require("child_process");
const { existsSync } = require("fs");
const { config } = require("dotenv");
const {
  intro,
  outro,
  text,
  confirm,
  spinner,
  note,
  isCancel,
  cancel,
} = require("@clack/prompts");

const root = join(__dirname, "..");
config({ path: join(root, ".env") });

const pipelineDir = join(root, "pipeline");

function normalizeCategory(input) {
  return String(input || "air-filters")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
}

async function main() {
  intro("MyBuyerAdvocate — Content pipeline");

  if (!process.env.DATABASE_URL) {
    cancel("DATABASE_URL is not set. Add it to .env at the repo root.");
    process.exit(1);
  }

  const useMock = await confirm({
    message: "Run in mock mode? (no API key — uses fake AI responses for testing)",
    initialValue: false,
  });
  if (isCancel(useMock)) {
    cancel("Cancelled.");
    process.exit(0);
  }
  if (!useMock && !process.env.ANTHROPIC_API_KEY) {
    cancel("ANTHROPIC_API_KEY is not set. Add your Anthropic API key to .env, or run in mock mode.");
    process.exit(1);
  }

  const categoryInput = await text({
    message: "Guide category",
    placeholder: "e.g. air-filters, water-filters, furnace-filters",
    initialValue: "air-filters",
    validate(value) {
      if (!value || !value.trim()) return "Enter a category (e.g. air-filters).";
    },
  });
  if (isCancel(categoryInput)) {
    cancel("Cancelled.");
    process.exit(0);
  }

  const publish = await confirm({
    message: "Publish the guide so it appears on the site?",
    initialValue: true,
  });
  if (isCancel(publish)) {
    cancel("Cancelled.");
    process.exit(0);
  }

  const category = normalizeCategory(categoryInput);
  const publishFlag = publish ? ["--publish"] : [];
  const mockFlag = useMock ? ["--mock"] : [];

  note(
    `Category: ${category}\n${useMock ? "Mock mode (no API key).\n" : ""}${publish ? "Guide will be published." : "Guide will be saved as draft."}`,
    "Ready to run"
  );

  const s = spinner();

  if (!existsSync(join(pipelineDir, "node_modules"))) {
    s.start("Installing pipeline dependencies…");
    await new Promise((resolve, reject) => {
      const install = spawn("npm", ["install"], {
        cwd: pipelineDir,
        stdio: "inherit",
        shell: true,
      });
      install.on("close", (code) => (code === 0 ? resolve() : reject(new Error("npm install failed"))));
      install.on("error", reject);
    });
    s.stop("Pipeline dependencies installed.");
  }

  s.start("Running pipeline (Researcher → Data → Writer → Reviewer → SEO)…");

  return new Promise((resolve, reject) => {
    const child = spawn(
      "npx",
      ["tsx", "src/run-and-persist.ts", category, ...publishFlag, ...mockFlag],
      {
        cwd: pipelineDir,
        stdio: "inherit",
        shell: true,
        env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
      }
    );
    child.on("close", (code) => {
      s.stop(code === 0 ? "Pipeline finished." : "Pipeline failed.");
      if (code !== 0) {
        reject(new Error(`Pipeline exited with code ${code}`));
        process.exit(code);
      }
      outro(
        `Done. Restart the site (npm run dev in site/) to see the new guide at /guides/${category}`
      );
      resolve();
    });
    child.on("error", (err) => {
      s.stop("Failed to run pipeline.");
      reject(err);
      process.exit(1);
    });
  });
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
