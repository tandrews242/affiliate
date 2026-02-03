import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..", "..");

function read(path: string): string {
  try {
    return readFileSync(join(ROOT, path), "utf-8");
  } catch {
    return "";
  }
}

export const BLUEPRINT = read("docs/BLUEPRINT.md");
export const STYLE_GUIDE = read("docs/STYLE_GUIDE.md");
export const EXPLAINABLE = read("docs/EXPLAINABLE_RECOMMENDATIONS.md");
export const RESEARCHER_CONFIG = read("agents/researcher.config.md");
export const DATA_CONFIG = read("agents/data.config.md");
export const WRITER_CONFIG = read("agents/writer.config.md");
export const REVIEWER_CONFIG = read("agents/reviewer.config.md");
export const SEO_CONFIG = read("agents/seo.config.md");
