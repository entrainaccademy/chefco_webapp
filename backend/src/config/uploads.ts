import { mkdirSync } from "node:fs";
import path from "node:path";

export const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

mkdirSync(UPLOAD_DIR, { recursive: true });
