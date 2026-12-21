// Deletes the end-to-end database folder so every run starts empty.
// Runs before the dev server starts; the app recreates and migrates the file.
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
rmSync(path.join(here, ".tmp"), { recursive: true, force: true });
